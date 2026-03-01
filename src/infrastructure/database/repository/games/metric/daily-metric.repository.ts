import { Inject, Injectable } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import { and, gte, lte } from "drizzle-orm";
import { BaseRepository } from "@/infrastructure/database/base";
import { dailyMetricsTable } from "@/infrastructure/database/schema";
import {
  DailyMetric as DailyMetricRow,
  NewDailyMetric,
} from "@/infrastructure/database/types";
import { DailyMetric as DailyMetricEntity } from "@/domain/game-leaderboard/entities/daily-metric.entity";
import { DailyMetricProps } from "@/domain/game-leaderboard/interfaces";
import { DrizzleDb } from "@/infrastructure/database/database.types";

@Injectable()
export class DailyMetricRepository extends BaseRepository<
  typeof dailyMetricsTable,
  DailyMetricRow,
  NewDailyMetric
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, dailyMetricsTable);
  }

  private toEntity(row: DailyMetricRow | null): DailyMetricEntity | null {
    if (!row) return null;
    const props: DailyMetricProps = {
      id: row.id,
      date: row.date,
      active_users: row.activeUsers,
      xp_distributed: row.xpDistributed,
      badges_awarded: row.badgesAwarded,
      engagement_rate: row.engagementRate,
      created_at: row.createdAt,
      updated_at: row.updatedAt,
    };
    return DailyMetricEntity.fromPersistence(props);
  }

  private toUpdatePayload(
    patch: Partial<DailyMetricProps>
  ): Partial<NewDailyMetric> {
    const update: Partial<NewDailyMetric> = {};
    if (patch.date !== undefined) update.date = patch.date;
    if (patch.active_users !== undefined)
      update.activeUsers = patch.active_users;
    if (patch.xp_distributed !== undefined)
      update.xpDistributed = patch.xp_distributed;
    if (patch.badges_awarded !== undefined)
      update.badgesAwarded = patch.badges_awarded;
    if (patch.engagement_rate !== undefined)
      update.engagementRate = patch.engagement_rate;
    return update;
  }

  async findById(id: string | number): Promise<DailyMetricEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async findRange(
    fromDate?: string,
    toDate?: string
  ): Promise<DailyMetricEntity[]> {
    const conditions = [];

    if (fromDate) {
      conditions.push(gte(dailyMetricsTable.date, fromDate));
    }
    if (toDate) {
      conditions.push(lte(dailyMetricsTable.date, toDate));
    }

    const where = conditions.length ? and(...conditions) : undefined;

    const rows = await super.findMany(where, {
      orderBy: [{ column: "date", direction: "desc" }],
    });
    return rows.map(row => this.toEntity(row)!);
  }

  async createEntity(entity: DailyMetricEntity): Promise<DailyMetricEntity> {
    const row = await super.create({
      date: entity.date,
      activeUsers: entity.activeUsers,
      xpDistributed: entity.xpDistributed,
      badgesAwarded: entity.badgesAwarded,
      engagementRate: entity.engagementRate,
    });
    return this.toEntity(row)!;
  }

  async updateById(
    id: string | number,
    patch: Partial<DailyMetricProps>
  ): Promise<DailyMetricEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }

  async upsertByDate(data: DailyMetricProps): Promise<DailyMetricEntity> {
    const row = await super.upsert(
      this.toUpdatePayload(data) as NewDailyMetric,
      "date"
    );
    return this.toEntity(row)!;
  }
}
