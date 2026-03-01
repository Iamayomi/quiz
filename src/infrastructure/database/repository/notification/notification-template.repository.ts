import { Injectable, Inject } from "@nestjs/common";
import { and, count, desc, eq, ilike, or } from "drizzle-orm";
import { NotificationChannel } from "@/common";
import { DRIZZLE_DB } from "@/config";
import type { DrizzleDb } from "@/infrastructure/database/database.types";
import { BaseRepository } from "@/infrastructure/database/base";
import { notificationTemplatesTable } from "@/infrastructure/database/schema";
import {
  NewNotificationTemplate,
  NotificationTemplate,
} from "@/infrastructure/database/types";

type AdminNotificationTemplateRow = {
  id: string;
  event_key: string;
  channel: NotificationChannel;
  title: string | null;
  subject: string | null;
  body: string;
  cta_text: string | null;
  cta_url: string | null;
  variables: Record<string, string> | null;
  created_at: Date;
  updated_at: Date;
};

type AdminNotificationTemplateListParams = {
  page?: number;
  limit?: number;
  eventKey?: string;
  channel?: NotificationChannel;
  search?: string;
};

@Injectable()
export class NotificationTemplateRepository extends BaseRepository<
  typeof notificationTemplatesTable,
  NotificationTemplate,
  NewNotificationTemplate
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, notificationTemplatesTable);
  }

  async listAdminTemplates(
    params: AdminNotificationTemplateListParams
  ): Promise<{ rows: AdminNotificationTemplateRow[]; total: number }> {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const offset = (page - 1) * limit;

    const conditions = [] as any[];

    if (params.channel) {
      conditions.push(eq(notificationTemplatesTable.channel, params.channel));
    }
    const eventKeyValue = params.eventKey?.trim();
    if (eventKeyValue) {
      conditions.push(eq(notificationTemplatesTable.eventKey, eventKeyValue));
    }

    const searchValue = params.search?.trim();
    if (searchValue) {
      const search = `%${searchValue}%`;
      conditions.push(
        or(
          ilike(notificationTemplatesTable.title, search),
          ilike(notificationTemplatesTable.subject, search),
          ilike(notificationTemplatesTable.body, search)
        )
      );
    }

    const whereClause = conditions.length ? and(...conditions) : undefined;

    const [{ total }] = await this.db
      .select({ total: count() })
      .from(notificationTemplatesTable)
      .where(whereClause);

    const rows = await this.db
      .select({
        id: notificationTemplatesTable.id,
        event_key: notificationTemplatesTable.eventKey,
        channel: notificationTemplatesTable.channel,
        title: notificationTemplatesTable.title,
        subject: notificationTemplatesTable.subject,
        body: notificationTemplatesTable.body,
        cta_text: notificationTemplatesTable.ctaText,
        cta_url: notificationTemplatesTable.ctaUrl,
        variables: notificationTemplatesTable.variables,
        created_at: notificationTemplatesTable.createdAt,
        updated_at: notificationTemplatesTable.updatedAt,
      })
      .from(notificationTemplatesTable)
      .where(whereClause)
      .orderBy(desc(notificationTemplatesTable.updatedAt))
      .limit(limit)
      .offset(offset);

    return {
      rows,
      total: Number(total ?? 0),
    };
  }

  async findByEventKeyAndChannel(
    eventKey: string,
    channel: NotificationChannel
  ): Promise<NotificationTemplate | null> {
    const rows = await this.db
      .select()
      .from(notificationTemplatesTable)
      .where(
        and(
          eq(notificationTemplatesTable.eventKey, eventKey),
          eq(notificationTemplatesTable.channel, channel)
        )
      )
      .limit(1);
    return rows[0] ?? null;
  }
}
