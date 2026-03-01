import { PgTableName, UserXpColumn } from "@/common";
import { integer, pgTable, timestamp, uuid } from "drizzle-orm/pg-core";
import { usersTable } from "../user/user.schema";

export const userXpTable = pgTable(PgTableName.USER_XP, {
  id: uuid(UserXpColumn.ID).primaryKey().defaultRandom(),

  userId: uuid(UserXpColumn.USER_ID)
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  totalXp: integer(UserXpColumn.TOTAL_XP).default(0).notNull(),
  level: integer(UserXpColumn.LEVEL).default(1).notNull(),

  createdAt: timestamp(UserXpColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp(UserXpColumn.UPDATED_AT, { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});
