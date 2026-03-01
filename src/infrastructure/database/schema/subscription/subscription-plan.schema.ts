import {
  PgEnumName,
  PgTableName,
  SubscriptionPlan,
  SubscriptionPlanColumn,
} from "@/common";
import {
  boolean,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const subscriptionPlanEnum = pgEnum(
  PgEnumName.SUBSCRIPTION_PLAN,
  SubscriptionPlan
);

export const subscriptionPlansTable = pgTable(PgTableName.SUBSCRIPTION_PLANS, {
  // Primary key with UUID and default random generation
  id: uuid(SubscriptionPlanColumn.ID).primaryKey().defaultRandom(),

  // Unique code for the subscription plan, used for referencing in the application logic
  plan: subscriptionPlanEnum(SubscriptionPlanColumn.PLAN).notNull().unique(),

  // Display name of the subscription plan (e.g., "Basic", "Premium")
  name: text(SubscriptionPlanColumn.NAME).notNull(),

  // Optional description providing details about the subscription plan
  price: numeric(SubscriptionPlanColumn.PRICE, {
    precision: 10,
    scale: 2,
  })
    .$type<number>()
    .notNull(),

  // Currency code for the subscription plan price (e.g., "USD", "NGN")
  currency: text(SubscriptionPlanColumn.CURRENCY).default("NGN").notNull(),

  // Billing cycle in months (e.g., 1 for monthly, 12 for yearly)
  billingCycleMonths: integer(
    SubscriptionPlanColumn.BILLING_CYCLE_MONTHS
  ).notNull(),

  // Indicates if this plan is the most popular choice among users
  isPopular: boolean(SubscriptionPlanColumn.IS_POPULAR)
    .default(false)
    .notNull(),
  // Optional percentage savings compared to the monthly plan, applicable for yearly plans
  savingsPercent: integer(SubscriptionPlanColumn.SAVINGS_PERCENT),

  // List of perks or benefits included in this subscription plan, stored as JSON array
  perks: jsonb(SubscriptionPlanColumn.PERKS)
    .$type<string[]>()
    .default([])
    .notNull(),

  // Indicates if the subscription plan is active and available for users to subscribe to
  isActive: boolean(SubscriptionPlanColumn.IS_ACTIVE).default(true).notNull(),

  // Timestamps for record keeping
  createdAt: timestamp(SubscriptionPlanColumn.CREATED_AT, {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
  // UpdatedAt can be automatically set to current time on update using triggers or application logic
  updatedAt: timestamp(SubscriptionPlanColumn.UPDATED_AT, {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
});
