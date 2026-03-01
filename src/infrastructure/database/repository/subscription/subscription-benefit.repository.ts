import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import type { DrizzleDb } from "../../database.types";
import { BaseRepository } from "../../base";
import { eq } from "drizzle-orm";
import { subscriptionBenefitsTable } from "@/infrastructure/database/schema";
import {
  NewSubscriptionBenefit,
  SubscriptionBenefit,
} from "../../types/subscription/subscription-benefit.types";
import { SubscriptionBenefitEntity } from "@/domain/subscription/entities";
import { SubscriptionBenefitProps } from "@/domain/subscription/interfaces";

@Injectable()
export class SubscriptionBenefitRepository extends BaseRepository<
  typeof subscriptionBenefitsTable,
  SubscriptionBenefit,
  NewSubscriptionBenefit
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, subscriptionBenefitsTable);
  }

  private toEntity(
    row: SubscriptionBenefit | null
  ): SubscriptionBenefitEntity | null {
    if (!row) return null;
    const props: SubscriptionBenefitProps = {
      id: row.id,
      title: row.title,
      description: row.description,
      is_active: row.isActive ?? false,
      sort_order: row.sortOrder ?? 0,
      created_at: row.createdAt,
      updated_at: row.updatedAt,
    };
    return SubscriptionBenefitEntity.fromPersistence(props);
  }

  private toUpdatePayload(
    patch: Partial<SubscriptionBenefitProps>
  ): Partial<NewSubscriptionBenefit> {
    const update: Partial<NewSubscriptionBenefit> = {};
    if (patch.title !== undefined) update.title = patch.title;
    if (patch.description !== undefined) update.description = patch.description;
    if (patch.is_active !== undefined) update.isActive = patch.is_active;
    if (patch.sort_order !== undefined) update.sortOrder = patch.sort_order;
    return update;
  }

  async listActive(): Promise<SubscriptionBenefitEntity[]> {
    const rows = await this.findMany(
      eq(subscriptionBenefitsTable.isActive, true),
      {
        orderBy: [{ column: "sortOrder", direction: "asc" }],
      }
    );
    return rows.map(row => this.toEntity(row)!);
  }

  async createEntity(
    entity: SubscriptionBenefitEntity
  ): Promise<SubscriptionBenefitEntity> {
    const row = await super.create({
      title: entity.title,
      description: entity.description,
      isActive: entity.isActive,
      sortOrder: entity.sortOrder,
    });
    return this.toEntity(row)!;
  }

  async updateById(
    id: string | number,
    patch: Partial<SubscriptionBenefitProps>
  ): Promise<SubscriptionBenefitEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }
}
