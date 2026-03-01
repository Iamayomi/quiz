import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import type { DrizzleDb } from "../../database.types";
import { sql } from "drizzle-orm";
import { BaseRepository } from "../../base";
import { dataUsageEventsTable } from "@/infrastructure/database/schema";
import {
  DataUsageEvent,
  NewDataUsageEvent,
} from "../../types/data-usage/data-usage.types";
import { DataUsageEvent as DataUsageEventEntity } from "@/domain/data-usage/entities";
import { DataUsageEventProps } from "@/domain/data-usage/interfaces";

@Injectable()
export class DataUsageRepository extends BaseRepository<
  typeof dataUsageEventsTable,
  DataUsageEvent,
  NewDataUsageEvent
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, dataUsageEventsTable);
  }

  private toEntity(row: DataUsageEvent | null): DataUsageEventEntity | null {
    if (!row) return null;
    const props: DataUsageEventProps = {
      id: row.id,
      user_id: row.userId,
      device_id: row.deviceId,
      feature: row.feature,
      direction: row.direction,
      bytes: Number(row.bytes ?? 0),
      occurred_at: row.occurredAt,
      meta: row.meta ?? {},
      created_at: row.createdAt,
    };
    return DataUsageEventEntity.fromPersistence(props);
  }

  async findById(id: string | number): Promise<DataUsageEventEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async createEntity(
    entity: DataUsageEventEntity
  ): Promise<DataUsageEventEntity> {
    const row = await super.create({
      userId: entity.userId,
      deviceId: entity.deviceId,
      feature: entity.feature,
      direction: entity.direction,
      bytes: entity.bytes,
      occurredAt: entity.occurredAt,
      meta: entity.meta ?? {},
    });
    return this.toEntity(row)!;
  }

  async aggregateTotals(params: {
    userId: string;
    deviceId?: string;
    start: Date;
    end: Date;
  }) {
    const deviceClause = params.deviceId
      ? sql`AND ${dataUsageEventsTable.deviceId} = ${params.deviceId}`
      : sql``;

    const result = await this.db.execute(sql`
      SELECT
        COALESCE(SUM(${dataUsageEventsTable.bytes}), 0) AS total,
        COALESCE(SUM(CASE WHEN ${dataUsageEventsTable.direction} = 'download' THEN ${dataUsageEventsTable.bytes} ELSE 0 END), 0) AS download,
        COALESCE(SUM(CASE WHEN ${dataUsageEventsTable.direction} = 'upload' THEN ${dataUsageEventsTable.bytes} ELSE 0 END), 0) AS upload
      FROM ${dataUsageEventsTable}
      WHERE ${dataUsageEventsTable.userId} = ${params.userId}
        ${deviceClause}
        AND ${dataUsageEventsTable.occurredAt} >= ${params.start}
        AND ${dataUsageEventsTable.occurredAt} < ${params.end}
    `);

    const row = result.rows[0] as Record<string, string | number>;

    return {
      total: Number(row.total ?? 0),
      download: Number(row.download ?? 0),
      upload: Number(row.upload ?? 0),
    };
  }

  async aggregateByFeature(params: {
    userId: string;
    deviceId?: string;
    start: Date;
    end: Date;
  }) {
    const deviceClause = params.deviceId
      ? sql`AND ${dataUsageEventsTable.deviceId} = ${params.deviceId}`
      : sql``;

    const result = await this.db.execute(sql`
      SELECT
        ${dataUsageEventsTable.feature} AS feature,
        COALESCE(SUM(${dataUsageEventsTable.bytes}), 0) AS total
      FROM ${dataUsageEventsTable}
      WHERE ${dataUsageEventsTable.userId} = ${params.userId}
        ${deviceClause}
        AND ${dataUsageEventsTable.occurredAt} >= ${params.start}
        AND ${dataUsageEventsTable.occurredAt} < ${params.end}
      GROUP BY ${dataUsageEventsTable.feature}
    `);

    return result.rows.map(row => ({
      feature: String(row.feature),
      total: Number((row as any).total ?? 0),
    }));
  }

  async aggregateByDay(params: {
    userId: string;
    deviceId?: string;
    start: Date;
    end: Date;
  }) {
    const deviceClause = params.deviceId
      ? sql`AND ${dataUsageEventsTable.deviceId} = ${params.deviceId}`
      : sql``;

    const result = await this.db.execute(sql`
      SELECT
        DATE_TRUNC('day', ${dataUsageEventsTable.occurredAt}) AS day,
        COALESCE(SUM(${dataUsageEventsTable.bytes}), 0) AS total
      FROM ${dataUsageEventsTable}
      WHERE ${dataUsageEventsTable.userId} = ${params.userId}
        ${deviceClause}
        AND ${dataUsageEventsTable.occurredAt} >= ${params.start}
        AND ${dataUsageEventsTable.occurredAt} < ${params.end}
      GROUP BY day
      ORDER BY day ASC
    `);

    return result.rows.map(row => ({
      day: new Date((row as any).day),
      total: Number((row as any).total ?? 0),
    }));
  }
}
