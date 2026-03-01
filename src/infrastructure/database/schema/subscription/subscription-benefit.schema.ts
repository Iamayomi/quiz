import {
  PgTableName,
  SubscriptionBenefitColumn,
} from "@/common";
import {
  boolean,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const subscriptionBenefitsTable = pgTable(
  PgTableName.SUBSCRIPTION_BENEFITS,
  {
    id: uuid(SubscriptionBenefitColumn.ID).primaryKey().defaultRandom(),

    title: text(SubscriptionBenefitColumn.TITLE).notNull(),

    description: text(SubscriptionBenefitColumn.DESCRIPTION).notNull(),

    isActive: boolean(SubscriptionBenefitColumn.IS_ACTIVE)
      .default(true)
      .notNull(),

    sortOrder: integer(SubscriptionBenefitColumn.SORT_ORDER)
      .default(0)
      .notNull(),

    createdAt: timestamp(SubscriptionBenefitColumn.CREATED_AT, {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),

    updatedAt: timestamp(SubscriptionBenefitColumn.UPDATED_AT, {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  }
);
