import {
  ActivityEventColumn,
  ActivityEventType,
  PgEnumName,
  PgTableName,
} from "@/common";
import { jsonb, pgEnum, pgTable, timestamp, uuid } from "drizzle-orm/pg-core";
import { usersTable } from "../user/user.schema";

export const activityEventTypeEnum = pgEnum(
  PgEnumName.ACTIVITY_EVENT_TYPE,
  ActivityEventType
);

export const activityEventsTable = pgTable(PgTableName.ACTIVITY_EVENTS, {
  id: uuid(ActivityEventColumn.ID).primaryKey().defaultRandom(),

  userId: uuid(ActivityEventColumn.USER_ID)
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  eventType: activityEventTypeEnum(ActivityEventColumn.EVENT_TYPE).notNull(),
  metadata: jsonb(ActivityEventColumn.METADATA).default({}).notNull(),
  createdAt: timestamp(ActivityEventColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
});
