import { NotificationDeduplicationColumn, PgTableName } from "@/common";
import {
  pgTable,
  timestamp,
  uuid,
  varchar,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { usersTable } from "../user/user.schema";

export const notificationDeduplicationTable = pgTable(
  PgTableName.NOTIFICATION_DEDUPLICATION,
  {
    id: uuid(NotificationDeduplicationColumn.ID).primaryKey().defaultRandom(),

    userId: uuid(NotificationDeduplicationColumn.USER_ID)
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),

    eventKey: varchar(NotificationDeduplicationColumn.EVENT_KEY, {
      length: 100,
    }).notNull(),

    dedupeKey: varchar(NotificationDeduplicationColumn.DEDUPE_KEY, {
      length: 255,
    }).notNull(),

    createdAt: timestamp(NotificationDeduplicationColumn.CREATED_AT, {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  table => ({
    userEventDedupeUnique: uniqueIndex(
      "notification_deduplication_user_event_dedupe_unique"
    ).on(table.userId, table.eventKey, table.dedupeKey),
  })
);
