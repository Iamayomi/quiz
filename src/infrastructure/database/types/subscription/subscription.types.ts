import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { subscriptionsTable } from "@/infrastructure/database/schema";

export type Subscription = Omit<
  InferSelectModel<typeof subscriptionsTable>,
  "amount"
> & {
  amount: number;
};

export type NewSubscription = InferInsertModel<typeof subscriptionsTable>;
