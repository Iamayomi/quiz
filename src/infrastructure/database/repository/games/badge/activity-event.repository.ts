import { Inject, Injectable } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import { eq } from "drizzle-orm";
import { BaseRepository } from "@/infrastructure/database/base";
import { activityEventsTable } from "@/infrastructure/database/schema";
import {
  ActivityEvent as ActivityEventRow,
  NewActivityEvent,
} from "@/infrastructure/database/types";
import { ActivityEvent as ActivityEventEntity } from "@/domain/game-activity/entities/activity-event.entity";
import { ActivityEventProps } from "@/domain/game-activity/interfaces";
import { DrizzleDb } from "@/infrastructure/database/database.types";

@Injectable()
export class ActivityEventRepository extends BaseRepository<
  typeof activityEventsTable,
  ActivityEventRow,
  NewActivityEvent
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, activityEventsTable);
  }

  private toEntity(row: ActivityEventRow | null): ActivityEventEntity | null {
    if (!row) return null;
    const props: ActivityEventProps = {
      id: row.id,
      user_id: row.userId,
      event_type: row.eventType,
      metadata: row.metadata as Record<string, unknown>,
      created_at: row.createdAt,
    };
    return ActivityEventEntity.fromPersistence(props);
  }

  async findById(id: string | number): Promise<ActivityEventEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async createEntity(entity: ActivityEventEntity): Promise<ActivityEventEntity> {
    const row = await super.create({
      userId: entity.userId,
      eventType: entity.eventType,
      metadata: entity.metadata,
    });
    return this.toEntity(row)!;
  }

  async paginateByUserId(userId: string, page?: number, limit?: number) {
    const result = await super.paginate({
      page,
      limit,
      where: eq(activityEventsTable.userId, userId),
      orderBy: [{ column: "createdAt", direction: "desc" }],
    });
    return {
      ...result,
      items: result.items.map(row => this.toEntity(row)!),
    };
  }
}
