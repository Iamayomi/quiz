import {
  DataUsageColumn,
  DataUsageDirection,
  DataUsageFeature,
  PgEnumName,
  PgTableName,
} from "@/common";
import {
  bigint,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { usersTable } from "../user/user.schema";

export const dataUsageFeatureEnum = pgEnum(
  PgEnumName.DATA_USAGE_FEATURE,
  DataUsageFeature
);

export const dataUsageDirectionEnum = pgEnum(
  PgEnumName.DATA_USAGE_DIRECTION,
  DataUsageDirection
);

export const dataUsageEventsTable = pgTable(PgTableName.DATA_USAGE_EVENTS, {
  // Primary key generation using UUID
  id: uuid(DataUsageColumn.ID).primaryKey().defaultRandom(),

  // Foreign key to users table
  userId: uuid(DataUsageColumn.USER_ID)
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  // Device identifier (e.g., for mobile devices)
  deviceId: text(DataUsageColumn.DEVICE_ID).notNull(),

  // Feature or service for which data usage is being tracked
  feature: dataUsageFeatureEnum(DataUsageColumn.FEATURE).notNull(),

  // Direction of data usage (upload or download)
  direction: dataUsageDirectionEnum(DataUsageColumn.DIRECTION).notNull(),

  // Amount of data used in bytes
  bytes: bigint(DataUsageColumn.BYTES, { mode: "number" }).notNull(),

  // Timestamp of when the data usage event occurred
  occurredAt: timestamp(DataUsageColumn.OCCURRED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),

  // Additional metadata related to the data usage event (optional)
  meta: jsonb(DataUsageColumn.META).$type<Record<string, any>>().default({}),

  // Timestamp of when the record was created
  createdAt: timestamp(DataUsageColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
});
