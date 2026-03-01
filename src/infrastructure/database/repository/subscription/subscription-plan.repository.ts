import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import type { DrizzleDb } from "../../database.types";
import { asc, eq, sql } from "drizzle-orm";
import { BaseRepository } from "../../base";
import { subscriptionPlansTable } from "@/infrastructure/database/schema";
import {
  NewSubscriptionPlanRecord,
  SubscriptionPlanRecord,
} from "../../types/subscription/subscription-plan.types";
import { SubscriptionPlan, SubscriptionStatus } from "@/common";
import { SubscriptionPlanEntity } from "@/domain/subscription/entities";
import { SubscriptionPlanProps } from "@/domain/subscription/interfaces";

@Injectable()
export class SubscriptionPlanRepository extends BaseRepository<
  typeof subscriptionPlansTable,
  SubscriptionPlanRecord,
  NewSubscriptionPlanRecord
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, subscriptionPlansTable);
  }

  private toEntity(
    row: SubscriptionPlanRecord | null
  ): SubscriptionPlanEntity | null {
    if (!row) return null;
    const props: SubscriptionPlanProps = {
      id: row.id,
      plan: row.plan,
      name: row.name,
      price: Number(row.price ?? 0),
      currency: row.currency,
      billing_cycle_months: row.billingCycleMonths,
      is_popular: row.isPopular ?? false,
      savings_percent:
        row.savingsPercent === null || row.savingsPercent === undefined
          ? null
          : Number(row.savingsPercent),
      perks: row.perks ?? [],
      is_active: row.isActive ?? false,
      created_at: row.createdAt,
      updated_at: row.updatedAt,
    };
    return SubscriptionPlanEntity.fromPersistence(props);
  }

  private toUpdatePayload(
    patch: Partial<SubscriptionPlanProps>
  ): Partial<NewSubscriptionPlanRecord> {
    const update: Partial<NewSubscriptionPlanRecord> = {};
    if (patch.plan !== undefined) update.plan = patch.plan;
    if (patch.name !== undefined) update.name = patch.name;
    if (patch.price !== undefined) update.price = patch.price as any;
    if (patch.currency !== undefined) update.currency = patch.currency;
    if (patch.billing_cycle_months !== undefined)
      update.billingCycleMonths = patch.billing_cycle_months;
    if (patch.is_popular !== undefined) update.isPopular = patch.is_popular;
    if (patch.savings_percent !== undefined)
      update.savingsPercent = patch.savings_percent;
    if (patch.perks !== undefined) update.perks = patch.perks;
    if (patch.is_active !== undefined) update.isActive = patch.is_active;
    return update;
  }

  async findByPlan(
    plan: SubscriptionPlan
  ): Promise<SubscriptionPlanEntity | null> {
    return this.toEntity(
      await this.findOne(eq(subscriptionPlansTable.plan, plan))
    );
  }

  async findById(id: string | number): Promise<SubscriptionPlanEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async findByPlanIncludingInactive(
    plan: SubscriptionPlan
  ): Promise<SubscriptionPlanEntity | null> {
    const rows = await this.db
      .select()
      .from(subscriptionPlansTable)
      .where(eq(subscriptionPlansTable.plan, plan))
      .limit(1);

    return this.toEntity(rows[0] ?? null);
  }

  async findByIdIncludingInactive(
    id: string
  ): Promise<SubscriptionPlanEntity | null> {
    const rows = await this.db
      .select()
      .from(subscriptionPlansTable)
      .where(eq(subscriptionPlansTable.id, id))
      .limit(1);

    return this.toEntity(rows[0] ?? null);
  }

  async listActive(): Promise<SubscriptionPlanEntity[]> {
    const rows = await this.findMany(
      eq(subscriptionPlansTable.isActive, true),
      {
        orderBy: [
          { column: "billingCycleMonths", direction: "asc" },
          { column: "price", direction: "asc" },
        ],
      }
    );
    return rows.map(row => this.toEntity(row)!);
  }

  async countActive(): Promise<number> {
    return this.count(eq(subscriptionPlansTable.isActive, true));
  }

  async listActiveWithMetrics(): Promise<
    Array<{
      id: string;
      plan: SubscriptionPlan;
      name: string;
      price: number;
      currency: string;
      billing_cycle_months: number;
      is_popular: boolean;
      savings_percent: number | null;
      perks: string[];
      is_active: boolean;
      active_subscriptions: number;
      total_students: number;
      revenue_rate: number;
    }>
  > {
    const result = await this.db.execute(sql`
      SELECT
        p.id,
        p.plan,
        p.name,
        p.price,
        p.currency,
        p.billing_cycle_months,
        p.is_popular,
        p.savings_percent,
        p.perks,
        p.is_active,
        COALESCE(COUNT(s.id) FILTER (WHERE s.status = ${SubscriptionStatus.ACTIVE}), 0)::int
          AS active_subscriptions,
        COALESCE(
          COUNT(DISTINCT s.user_id) FILTER (WHERE s.status = ${SubscriptionStatus.ACTIVE}),
          0
        )::int AS total_students,
        COALESCE(
          SUM(
            (s.amount::numeric / NULLIF(p.billing_cycle_months, 0))::numeric
          ) FILTER (WHERE s.status = ${SubscriptionStatus.ACTIVE}),
          0
        ) AS revenue_rate
      FROM "subscription_plans" p
      LEFT JOIN "subscriptions" s ON s.plan = p.plan
      WHERE p.is_active = true
      GROUP BY p.id
      ORDER BY p.billing_cycle_months ASC, p.price ASC;
    `);

    return result.rows.map(row => ({
      id: String((row as any).id),
      plan: (row as any).plan as SubscriptionPlan,
      name: String((row as any).name ?? ""),
      price: Number((row as any).price ?? 0),
      currency: String((row as any).currency ?? "NGN"),
      billing_cycle_months: Number((row as any).billing_cycle_months ?? 0),
      is_popular: Boolean((row as any).is_popular),
      savings_percent:
        (row as any).savings_percent === null
          ? null
          : Number((row as any).savings_percent ?? 0),
      perks: ((row as any).perks ?? []) as string[],
      is_active: Boolean((row as any).is_active),
      active_subscriptions: Number((row as any).active_subscriptions ?? 0),
      total_students: Number((row as any).total_students ?? 0),
      revenue_rate: Number(Number((row as any).revenue_rate ?? 0).toFixed(2)),
    }));
  }

  async listAll(): Promise<SubscriptionPlanEntity[]> {
    const rows = await this.db
      .select()
      .from(subscriptionPlansTable)
      .orderBy(
        asc(subscriptionPlansTable.billingCycleMonths),
        asc(subscriptionPlansTable.price)
      );
    return rows.map(row => this.toEntity(row)!);
  }

  async updateByIdIncludingInactive(
    id: string,
    data: Partial<SubscriptionPlanProps>
  ): Promise<SubscriptionPlanEntity | null> {
    const rows = await this.db
      .update(subscriptionPlansTable)
      .set({ ...this.toUpdatePayload(data), updatedAt: new Date() })
      .where(eq(subscriptionPlansTable.id, id))
      .returning();

    return this.toEntity(rows[0] ?? null);
  }

  async createEntity(
    entity: SubscriptionPlanEntity
  ): Promise<SubscriptionPlanEntity> {
    const row = await super.create({
      plan: entity.plan,
      name: entity.name,
      price: entity.price as any,
      currency: entity.currency,
      billingCycleMonths: entity.billingCycleMonths,
      isPopular: entity.isPopular,
      savingsPercent: entity.savingsPercent ?? null,
      perks: entity.perks ?? [],
      isActive: entity.isActive,
    });
    return this.toEntity(row)!;
  }

  async updateById(
    id: string | number,
    patch: Partial<SubscriptionPlanProps>
  ): Promise<SubscriptionPlanEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }
}
