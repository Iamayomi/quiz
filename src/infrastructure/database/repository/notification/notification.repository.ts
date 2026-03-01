import { Injectable, Inject } from "@nestjs/common";
import { and, count, desc, eq, gte, ilike, lte, or, sql } from "drizzle-orm";
import { NotificationChannel, NotificationStatus } from "@/common";
import { DRIZZLE_DB } from "@/config";
import type { DrizzleDb } from "@/infrastructure/database/database.types";
import { BaseRepository } from "@/infrastructure/database/base";
import { notificationsTable, usersTable } from "@/infrastructure/database/schema";
import { NewNotification, Notification } from "@/infrastructure/database/types";

type AdminNotificationRow = {
  id: string;
  user_id: string;
  user_email: string | null;
  event_key: string | null;
  template_id: string | null;
  channel: NotificationChannel;
  status: NotificationStatus;
  title: string | null;
  body: string;
  metadata: Record<string, any> | null;
  scheduled_at: Date | null;
  sent_at: Date | null;
  error: string | null;
  created_at: Date;
};

type AdminNotificationListParams = {
  page?: number;
  limit?: number;
  userId?: string;
  status?: NotificationStatus;
  channel?: NotificationChannel;
  eventKey?: string;
  from?: string;
  to?: string;
  search?: string;
};

type AdminNotificationAnalyticsParams = {
  from?: string;
  to?: string;
  eventKey?: string;
};

type AdminNotificationAnalyticsResult = {
  totals: {
    total: number;
    sent: number;
    failed: number;
    pending: number;
    scheduled: number;
  };
  by_status: Array<{
    status: NotificationStatus;
    count: number;
  }>;
  by_channel: Array<{
    channel: NotificationChannel;
    count: number;
  }>;
  by_event_key: Array<{
    event_key: string | null;
    count: number;
  }>;
  daily: Array<{
    date: string;
    total: number;
    sent: number;
    failed: number;
  }>;
};

@Injectable()
export class NotificationRepository extends BaseRepository<
  typeof notificationsTable,
  Notification,
  NewNotification
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, notificationsTable);
  }

  async findAdminNotificationById(
    id: string
  ): Promise<AdminNotificationRow | null> {
    const rows = await this.db
      .select({
        id: notificationsTable.id,
        user_id: notificationsTable.userId,
        user_email: usersTable.email,
        event_key: notificationsTable.eventKey,
        template_id: notificationsTable.templateId,
        channel: notificationsTable.sentVia,
        status: notificationsTable.status,
        title: notificationsTable.title,
        body: notificationsTable.body,
        metadata: notificationsTable.metadata,
        scheduled_at: notificationsTable.scheduledAt,
        sent_at: notificationsTable.sentAt,
        error: notificationsTable.error,
        created_at: notificationsTable.createdAt,
      })
      .from(notificationsTable)
      .leftJoin(usersTable, eq(notificationsTable.userId, usersTable.id))
      .where(eq(notificationsTable.id, id))
      .limit(1);

    const row = rows[0];
    if (!row) return null;
    return {
      ...row,
      channel: row.channel as NotificationChannel,
      status: row.status as NotificationStatus,
    };
  }

  async listAdminNotifications(params: AdminNotificationListParams): Promise<{
    rows: AdminNotificationRow[];
    total: number;
  }> {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const offset = (page - 1) * limit;

    const conditions = [] as any[];

    if (params.userId) {
      conditions.push(eq(notificationsTable.userId, params.userId));
    }
    if (params.status) {
      conditions.push(eq(notificationsTable.status, params.status));
    }
    if (params.channel) {
      conditions.push(eq(notificationsTable.sentVia, params.channel));
    }
    const eventKeyValue = params.eventKey?.trim();
    if (eventKeyValue) {
      conditions.push(eq(notificationsTable.eventKey, eventKeyValue));
    }
    if (params.from) {
      conditions.push(gte(notificationsTable.createdAt, new Date(params.from)));
    }
    if (params.to) {
      conditions.push(lte(notificationsTable.createdAt, new Date(params.to)));
    }

    const searchValue = params.search?.trim();
    if (searchValue) {
      const search = `%${searchValue}%`;
      conditions.push(
        or(
          ilike(notificationsTable.title, search),
          ilike(notificationsTable.body, search),
          ilike(usersTable.email, search)
        )
      );
    }

    const whereClause = conditions.length ? and(...conditions) : undefined;

    const [{ total }] = await this.db
      .select({ total: count() })
      .from(notificationsTable)
      .leftJoin(usersTable, eq(notificationsTable.userId, usersTable.id))
      .where(whereClause);

    const rows = await this.db
      .select({
        id: notificationsTable.id,
        user_id: notificationsTable.userId,
        user_email: usersTable.email,
        event_key: notificationsTable.eventKey,
        template_id: notificationsTable.templateId,
        channel: notificationsTable.sentVia,
        status: notificationsTable.status,
        title: notificationsTable.title,
        body: notificationsTable.body,
        metadata: notificationsTable.metadata,
        scheduled_at: notificationsTable.scheduledAt,
        sent_at: notificationsTable.sentAt,
        error: notificationsTable.error,
        created_at: notificationsTable.createdAt,
      })
      .from(notificationsTable)
      .leftJoin(usersTable, eq(notificationsTable.userId, usersTable.id))
      .where(whereClause)
      .orderBy(desc(notificationsTable.createdAt))
      .limit(limit)
      .offset(offset);

    return {
      rows: rows.map(row => ({
        ...row,
        channel: row.channel as NotificationChannel,
        status: row.status as NotificationStatus,
      })),
      total: Number(total ?? 0),
    };
  }

  async getAdminAnalytics(
    params: AdminNotificationAnalyticsParams
  ): Promise<AdminNotificationAnalyticsResult> {
    const fromDate = params.from ? new Date(params.from) : null;
    const toDate = params.to ? new Date(params.to) : null;

    const fromClause = fromDate ? sql`AND n.created_at >= ${fromDate}` : sql``;
    const toClause = toDate ? sql`AND n.created_at <= ${toDate}` : sql``;
    const eventKeyValue = params.eventKey?.trim();

    const eventKeyClause = eventKeyValue
      ? sql`AND n.event_key = ${eventKeyValue}`
      : sql``;

    const baseWhere = sql`WHERE 1=1 ${fromClause} ${toClause} ${eventKeyClause}`;

    const totalsResult = await this.db.execute(sql`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE n.status = ${NotificationStatus.SENT})::int AS sent,
        COUNT(*) FILTER (WHERE n.status = ${NotificationStatus.FAILED})::int AS failed,
        COUNT(*) FILTER (WHERE n.status = ${NotificationStatus.PENDING})::int AS pending,
        COUNT(*) FILTER (WHERE n.status = ${NotificationStatus.SCHEDULED})::int AS scheduled
      FROM "notifications" n
      ${baseWhere}
    `);

    const statusResult = await this.db.execute(sql`
      SELECT
        n.status AS status,
        COUNT(*)::int AS count
      FROM "notifications" n
      ${baseWhere}
      GROUP BY n.status
      ORDER BY count DESC
    `);

    const channelResult = await this.db.execute(sql`
      SELECT
        n.sent_via AS channel,
        COUNT(*)::int AS count
      FROM "notifications" n
      ${baseWhere}
      GROUP BY n.sent_via
      ORDER BY count DESC
    `);

    const eventResult = await this.db.execute(sql`
      SELECT
        COALESCE(n.event_key, 'unknown') AS event_key,
        COUNT(*)::int AS count
      FROM "notifications" n
      ${baseWhere}
      GROUP BY n.event_key
      ORDER BY count DESC
    `);

    const dailyResult = await this.db.execute(sql`
      SELECT
        date_trunc('day', n.created_at)::date AS date,
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE n.status = ${NotificationStatus.SENT})::int AS sent,
        COUNT(*) FILTER (WHERE n.status = ${NotificationStatus.FAILED})::int AS failed
      FROM "notifications" n
      ${baseWhere}
      GROUP BY date
      ORDER BY date ASC
    `);

    const totalsRow = totalsResult.rows[0] as Record<string, any> | undefined;

    return {
      totals: {
        total: Number(totalsRow?.total ?? 0),
        sent: Number(totalsRow?.sent ?? 0),
        failed: Number(totalsRow?.failed ?? 0),
        pending: Number(totalsRow?.pending ?? 0),
        scheduled: Number(totalsRow?.scheduled ?? 0),
      },
      by_status: statusResult.rows.map(row => ({
        status: row.status as NotificationStatus,
        count: Number((row as any).count ?? 0),
      })),
      by_channel: channelResult.rows.map(row => ({
        channel: row.channel as NotificationChannel,
        count: Number((row as any).count ?? 0),
      })),
      by_event_key: eventResult.rows.map(row => ({
        event_key: (row as any).event_key ?? null,
        count: Number((row as any).count ?? 0),
      })),
      daily: dailyResult.rows.map(row => ({
        date: String((row as any).date),
        total: Number((row as any).total ?? 0),
        sent: Number((row as any).sent ?? 0),
        failed: Number((row as any).failed ?? 0),
      })),
    };
  }

  async markSent(id: string, sentAt: Date = new Date()) {
    await this.db
      .update(notificationsTable)
      .set({ status: NotificationStatus.SENT, sentAt })
      .where(eq(notificationsTable.id, id));
  }

  async markFailed(
    id: string,
    errorMessage?: string,
    metadata?: Record<string, any>
  ) {
    const merged = metadata
      ? { ...metadata, last_error: errorMessage }
      : { last_error: errorMessage };

    await this.db
      .update(notificationsTable)
      .set({
        status: NotificationStatus.FAILED,
        metadata: merged,
        error: errorMessage ?? null,
      })
      .where(eq(notificationsTable.id, id));
  }
}
