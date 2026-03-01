import {
  PgEnumName,
  PgTableName,
  SubscriptionColumn,
  SubscriptionStatus,
} from "@/common";
import {
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { usersTable } from "../user/user.schema";
import { subscriptionPlanEnum } from "./subscription-plan.schema";

export const subscriptionStatusEnum = pgEnum(
  PgEnumName.SUBSCRIPTION_STATUS,
  SubscriptionStatus
);

export const subscriptionsTable = pgTable(PgTableName.SUBSCRIPTIONS, {
  // Primary key with UUID and default random generation
  id: uuid(SubscriptionColumn.ID).primaryKey().defaultRandom(),

  // Foreign key to users table with cascade on delete
  userId: uuid(SubscriptionColumn.USER_ID)
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  // Enum column for subscription plan, referencing the subscriptionPlanEnum defined in subscription-plan.schema.ts
  plan: subscriptionPlanEnum(SubscriptionColumn.PLAN).notNull(),

  // Status of the subscription (e.g., pending, active, canceled)
  status: subscriptionStatusEnum(SubscriptionColumn.STATUS)
    .default(SubscriptionStatus.PENDING)
    .notNull(),

  // Amount charged for the subscription, stored as numeric with precision and scale
  amount: numeric(SubscriptionColumn.AMOUNT, {
    precision: 10,
    scale: 2,
  }).notNull(),

  // Currency code (e.g., USD, NGN) with a default value of "NGN"
  currency: text(SubscriptionColumn.CURRENCY).default("NGN").notNull(),

  // Timestamps for subscription lifecycle events
  startedAt: timestamp(SubscriptionColumn.STARTED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),

  // Optional end date for the subscription, can be null if ongoing
  endsAt: timestamp(SubscriptionColumn.ENDS_AT, { withTimezone: true }),

  // Optional canceledAt timestamp to track when a subscription was canceled
  canceledAt: timestamp(SubscriptionColumn.CANCELED_AT, {
    withTimezone: true,
  }),

  // Optional fields for payment provider details
  provider: text(SubscriptionColumn.PROVIDER),

  // Reference ID from the payment provider (e.g., transaction ID, subscription ID)
  providerRef: text(SubscriptionColumn.PROVIDER_REF),

  // Additional metadata related to the subscription, stored as JSONB for flexibility
  metadata: jsonb(SubscriptionColumn.METADATA)
    .$type<Record<string, any>>()
    .default({}),

  // Timestamps for record keeping
  createdAt: timestamp(SubscriptionColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
  // UpdatedAt can be automatically set to current time on update using triggers or application logic
  updatedAt: timestamp(SubscriptionColumn.UPDATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
});
