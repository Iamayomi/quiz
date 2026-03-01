import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { subscriptionBenefitsTable } from "@/infrastructure/database/schema";

export type SubscriptionBenefit = InferSelectModel<
  typeof subscriptionBenefitsTable
>;
export type NewSubscriptionBenefit = InferInsertModel<
  typeof subscriptionBenefitsTable
>;
