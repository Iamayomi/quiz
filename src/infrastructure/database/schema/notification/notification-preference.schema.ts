import {
  NotificationDigestFrequency,
  NotificationPreferenceColumn,
  PgTableName,
} from "@/common";
import {
  boolean,
  pgTable,
  time,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { usersTable } from "../user/user.schema";
import { notificationDigestFrequencyEnum } from "./notification.enum";

export const notificationPreferencesTable = pgTable(
  PgTableName.NOTIFICATION_PREFERENCES,
  {
    id: uuid(NotificationPreferenceColumn.ID).primaryKey().defaultRandom(),

    userId: uuid(NotificationPreferenceColumn.USER_ID)
      .notNull()
      .unique()
      .references(() => usersTable.id, { onDelete: "cascade" }),

    allEnabled: boolean(NotificationPreferenceColumn.ALL_ENABLED)
      .default(true)
      .notNull(),

    pushEnabled: boolean(NotificationPreferenceColumn.PUSH_ENABLED)
      .default(true)
      .notNull(),

    emailEnabled: boolean(NotificationPreferenceColumn.EMAIL_ENABLED)
      .default(true)
      .notNull(),

    inAppEnabled: boolean(NotificationPreferenceColumn.IN_APP_ENABLED)
      .default(true)
      .notNull(),

    digestFrequency: notificationDigestFrequencyEnum(
      NotificationPreferenceColumn.DIGEST_FREQUENCY
    )
      .default(NotificationDigestFrequency.WEEKLY)
      .notNull(),

    quietHoursEnabled: boolean(NotificationPreferenceColumn.QUIET_HOURS_ENABLED)
      .default(false)
      .notNull(),

    quietHoursStart: time(NotificationPreferenceColumn.QUIET_HOURS_START),

    quietHoursEnd: time(NotificationPreferenceColumn.QUIET_HOURS_END),

    createdAt: timestamp(NotificationPreferenceColumn.CREATED_AT, {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),

    updatedAt: timestamp(NotificationPreferenceColumn.UPDATED_AT, {
      withTimezone: true,
    })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  }
);
