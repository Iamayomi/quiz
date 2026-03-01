import { PgEnumName, PgTableName, XpSourceType, XpTransactionColumn } from "@/common";
import { integer, pgEnum, pgTable, timestamp, uuid } from "drizzle-orm/pg-core";
import { usersTable } from "../user/user.schema";

export const xpSourceTypeEnum = pgEnum(PgEnumName.XP_SOURCE_TYPE, XpSourceType);

export const xpTransactionsTable = pgTable(PgTableName.XP_TRANSACTIONS, {
  id: uuid(XpTransactionColumn.ID).primaryKey().defaultRandom(),

  userId: uuid(XpTransactionColumn.USER_ID)
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  sourceType: xpSourceTypeEnum(XpTransactionColumn.SOURCE_TYPE).notNull(),
  sourceId: uuid(XpTransactionColumn.SOURCE_ID).notNull(),
  xpAmount: integer(XpTransactionColumn.XP_AMOUNT).notNull(),

  createdAt: timestamp(XpTransactionColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
});
