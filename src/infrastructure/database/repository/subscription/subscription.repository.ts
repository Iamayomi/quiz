import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import type { DrizzleDb } from "../../database.types";
import { and, eq, gte, lte, isNotNull, sql } from "drizzle-orm";
import { BaseRepository } from "../../base";
import { subscriptionsTable } from "@/infrastructure/database/schema";
import {
  NewSubscription,
  Subscription,
} from "../../types/subscription/subscription.types";
import { SubscriptionStatus } from "@/common";
import { SubscriptionEntity } from "@/domain/subscription/entities";
import { SubscriptionProps } from "@/domain/subscription/interfaces";

@Injectable()
export class SubscriptionRepository extends BaseRepository<
  typeof subscriptionsTable,
  Subscription,
  NewSubscription
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, subscriptionsTable);
  }

  private toEntity(row: Subscription | null): SubscriptionEntity | null {
    if (!row) return null;
    const props: SubscriptionProps = {
      id: row.id,
      user_id: row.userId,
      plan: row.plan,
      status: row.status,
      amount: Number(row.amount ?? 0),
      currency: row.currency,
      started_at: row.startedAt,
      ends_at: row.endsAt ?? null,
      canceled_at: row.canceledAt ?? null,
      provider: row.provider ?? null,
      provider_ref: row.providerRef ?? null,
      metadata: row.metadata ?? {},
      created_at: row.createdAt,
      updated_at: row.updatedAt,
    };
    return SubscriptionEntity.fromPersistence(props);
  }

  private toUpdatePayload(
    patch: Partial<SubscriptionProps>
  ): Partial<NewSubscription> {
    const update: Partial<NewSubscription> = {};
    if (patch.user_id !== undefined) update.userId = patch.user_id;
    if (patch.plan !== undefined) update.plan = patch.plan;
    if (patch.status !== undefined) update.status = patch.status;
    if (patch.amount !== undefined) update.amount = patch.amount as any;
    if (patch.currency !== undefined) update.currency = patch.currency;
    if (patch.started_at !== undefined) update.startedAt = patch.started_at;
    if (patch.ends_at !== undefined) update.endsAt = patch.ends_at;
    if (patch.canceled_at !== undefined) update.canceledAt = patch.canceled_at;
    if (patch.provider !== undefined) update.provider = patch.provider;
    if (patch.provider_ref !== undefined) update.providerRef = patch.provider_ref;
    if (patch.metadata !== undefined) update.metadata = patch.metadata;
    return update;
  }

  async findById(id: string | number): Promise<SubscriptionEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async findActiveByUserId(userId: string): Promise<SubscriptionEntity | null> {
    const items = await this.findMany(
      and(
        eq(subscriptionsTable.userId, userId),
        eq(subscriptionsTable.status, SubscriptionStatus.ACTIVE)
      ),
      { orderBy: [{ column: "startedAt", direction: "desc" }], limit: 1 }
    );

    return this.toEntity(items[0] ?? null);
  }

  async findLatestByUserId(
    userId: string
  ): Promise<SubscriptionEntity | null> {
    const items = await this.findMany(eq(subscriptionsTable.userId, userId), {
      orderBy: [{ column: "createdAt", direction: "desc" }],
      limit: 1,
    });

    return this.toEntity(items[0] ?? null);
  }

  async countActive(): Promise<number> {
    return this.count(eq(subscriptionsTable.status, SubscriptionStatus.ACTIVE));
  }

  async countRenewalsDue(days = 7): Promise<number> {
    const now = new Date();
    const end = new Date(now);
    end.setDate(end.getDate() + days);

    return this.count(
      and(
        eq(subscriptionsTable.status, SubscriptionStatus.ACTIVE),
        isNotNull(subscriptionsTable.endsAt),
        gte(subscriptionsTable.endsAt, now),
        lte(subscriptionsTable.endsAt, end)
      )
    );
  }

  /**
   * Monthly recurring revenue based on active subscriptions.
   * Computed as sum(amount / billing_cycle_months).
   */
  async getRevenueRate(): Promise<number> {
    const result = await this.db.execute(sql`
      SELECT
        COALESCE(
          SUM(
            (s.amount::numeric / NULLIF(p.billing_cycle_months, 0))::numeric
          ),
          0
        ) AS mrr
      FROM "subscriptions" s
      JOIN "subscription_plans" p ON s.plan = p.plan
      WHERE s.status = ${SubscriptionStatus.ACTIVE};
    `);

    const row = (result.rows[0] ?? {}) as Record<string, any>;
    const mrr = Number(row.mrr ?? 0);
    return Number(mrr.toFixed(2));
  }

  async createEntity(
    entity: SubscriptionEntity
  ): Promise<SubscriptionEntity> {
    const row = await super.create({
      userId: entity.userId,
      plan: entity.plan,
      status: entity.status,
      amount: entity.amount as any,
      currency: entity.currency,
      startedAt: entity.startedAt,
      endsAt: entity.endsAt ?? null,
      canceledAt: entity.canceledAt ?? null,
      provider: entity.provider ?? null,
      providerRef: entity.providerRef ?? null,
      metadata: entity.metadata ?? {},
    });
    return this.toEntity(row)!;
  }

  async updateById(
    id: string | number,
    patch: Partial<SubscriptionProps>
  ): Promise<SubscriptionEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }
}
