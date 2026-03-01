import { NotificationColumn, NotificationStatus, PgTableName } from "@/common";
import {
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { usersTable } from "../user/user.schema";
import { notificationTemplatesTable } from "./notification-template.schema";

export const notificationsTable = pgTable(PgTableName.NOTIFICATIONS, {
  id: uuid(NotificationColumn.ID).primaryKey().defaultRandom(),

  userId: uuid(NotificationColumn.USER_ID)
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  eventKey: varchar(NotificationColumn.EVENT_KEY, { length: 100 }),

  templateId: uuid(NotificationColumn.TEMPLATE_ID).references(
    () => notificationTemplatesTable.id
  ),

  title: text(NotificationColumn.TITLE),

  body: text(NotificationColumn.BODY).notNull(),

  sentVia: varchar(NotificationColumn.SENT_VIA, { length: 20 }).notNull(),

  status: varchar(NotificationColumn.STATUS, { length: 20 })
    .default(NotificationStatus.PENDING)
    .notNull(),

  metadata: jsonb(NotificationColumn.METADATA)
    .$type<Record<string, any>>()
    .default({}),

  scheduledAt: timestamp(NotificationColumn.SCHEDULED_AT, {
    withTimezone: true,
  }),

  sentAt: timestamp(NotificationColumn.SENT_AT, { withTimezone: true }),

  error: text(NotificationColumn.ERROR),

  createdAt: timestamp(NotificationColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
});
