import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { paymentTransactionsTable } from "@/infrastructure/database/schema";

export type PaymentTransaction = Omit<
  InferSelectModel<typeof paymentTransactionsTable>,
  "amount"
> & {
  amount: number;
};

export type NewPaymentTransaction = InferInsertModel<
  typeof paymentTransactionsTable
>;
