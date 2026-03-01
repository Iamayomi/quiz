import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { subscriptionPlansTable } from "@/infrastructure/database/schema";

export type SubscriptionPlanRecord = Omit<
  InferSelectModel<typeof subscriptionPlansTable>,
  "price"
> & {
  price: number;
};
export type NewSubscriptionPlanRecord = InferInsertModel<
  typeof subscriptionPlansTable
>;
