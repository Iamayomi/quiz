import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { xpTransactionsTable } from "@/infrastructure/database/schema";

export type XpTransaction = InferSelectModel<typeof xpTransactionsTable>;
export type NewXpTransaction = InferInsertModel<typeof xpTransactionsTable>;
