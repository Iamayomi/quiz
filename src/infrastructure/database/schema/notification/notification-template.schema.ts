import {
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { NotificationTemplateColumn, PgTableName } from "@/common";
import { notificationChannelEnum } from "./notification.enum";
export const notificationTemplatesTable = pgTable(
  PgTableName.NOTIFICATION_TEMPLATES,
  {
    id: uuid(NotificationTemplateColumn.ID).primaryKey().defaultRandom(),

    eventKey: varchar(NotificationTemplateColumn.EVENT_KEY, {
      length: 100,
    }).notNull(),

    channel: notificationChannelEnum(
      NotificationTemplateColumn.CHANNEL
    ).notNull(),

    title: text(NotificationTemplateColumn.TITLE),

    subject: text(NotificationTemplateColumn.SUBJECT),

    body: text(NotificationTemplateColumn.BODY).notNull(),

    ctaText: varchar(NotificationTemplateColumn.CTA_TEXT, { length: 100 }),

    ctaUrl: text(NotificationTemplateColumn.CTA_URL),

    variables: jsonb(NotificationTemplateColumn.VARIABLES)
      .$type<Record<string, string>>()
      .default({}),

    createdAt: timestamp(NotificationTemplateColumn.CREATED_AT, {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),

    updatedAt: timestamp(NotificationTemplateColumn.UPDATED_AT, {
      withTimezone: true,
    })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  table => ({
    eventChannelUnique: uniqueIndex(
      "notification_templates_event_key_channel_unique"
    ).on(table.eventKey, table.channel),
  })
);
