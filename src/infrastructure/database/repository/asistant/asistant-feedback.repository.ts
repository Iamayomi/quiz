import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import type { DrizzleDb } from "../../database.types";
import { BaseRepository } from "../../base";
import { asistantFeedbackTable } from "@/infrastructure/database/schema";
import { AsistantFeedback, NewAsistantFeedback } from "@/infrastructure/database/types/asistant";
import { AsistantFeedbackEntity } from "@/domain/asistant/entities";
import { AsistantFeedbackProps } from "@/domain/asistant/interfaces";
import { count, sql } from "drizzle-orm";

@Injectable()
export class AsistantFeedbackRepository extends BaseRepository<
  typeof asistantFeedbackTable,
  AsistantFeedback,
  NewAsistantFeedback
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, asistantFeedbackTable);
  }

  private toEntity(row: AsistantFeedback | null): AsistantFeedbackEntity | null {
    if (!row) return null;
    const props: AsistantFeedbackProps = {
      id: row.id,
      message_id: row.messageId,
      user_id: row.userId,
      rating: row.rating,
      comment: row.comment ?? null,
      created_at: row.createdAt,
    };
    return AsistantFeedbackEntity.fromPersistence(props);
  }

  async createEntity(entity: AsistantFeedbackEntity): Promise<AsistantFeedbackEntity> {
    const row = await super.create({
      messageId: entity.messageId,
      userId: entity.userId,
      rating: entity.rating,
      comment: entity.comment ?? null,
    });
    return this.toEntity(row)!;
  }

  async countInRange(from: Date, to: Date): Promise<number> {
    const rows = await this.db
      .select({ total: count() })
      .from(asistantFeedbackTable)
      .where(andRange(from, to));
    return Number(rows[0]?.total ?? 0);
  }

  async countPositiveInRange(from: Date, to: Date, minRating = 4): Promise<number> {
    const rows = await this.db
      .select({ total: count() })
      .from(asistantFeedbackTable)
      .where(
        sql`${asistantFeedbackTable.rating} >= ${minRating} AND ${asistantFeedbackTable.createdAt} >= ${from} AND ${asistantFeedbackTable.createdAt} < ${to}`
      );
    return Number(rows[0]?.total ?? 0);
  }
}

const andRange = (from: Date, to: Date) =>
  sql`${asistantFeedbackTable.createdAt} >= ${from} AND ${asistantFeedbackTable.createdAt} < ${to}`;
