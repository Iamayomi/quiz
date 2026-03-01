import { PgTableName, UserNotificationSettingColumn } from "@/common";
import {
  boolean,
  pgTable,
  timestamp,
  uuid,
  varchar,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { usersTable } from "../user/user.schema";

export const userNotificationSettingsTable = pgTable(
  PgTableName.USER_NOTIFICATION_SETTINGS,
  {
    id: uuid(UserNotificationSettingColumn.ID).primaryKey().defaultRandom(),

    userId: uuid(UserNotificationSettingColumn.USER_ID)
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),

    eventKey: varchar(UserNotificationSettingColumn.EVENT_KEY, {
      length: 100,
    }).notNull(),

    enabled: boolean(UserNotificationSettingColumn.ENABLED)
      .default(true)
      .notNull(),

    createdAt: timestamp(UserNotificationSettingColumn.CREATED_AT, {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  table => ({
    userCategoryUnique: uniqueIndex(
      "user_notification_settings_user_event_unique"
    ).on(table.userId, table.eventKey),
  })
);
