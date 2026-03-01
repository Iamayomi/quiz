import { PgTableName, UserTaskColumn } from "@/common";
import { boolean, pgTable, timestamp, uuid } from "drizzle-orm/pg-core";
import { usersTable } from "../user/user.schema";
import { tasksTable } from "./task.schema";

export const userTasksTable = pgTable(PgTableName.USER_TASKS, {
  id: uuid(UserTaskColumn.ID).primaryKey().defaultRandom(),

  userId: uuid(UserTaskColumn.USER_ID)
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  taskId: uuid(UserTaskColumn.TASK_ID)
    .notNull()
    .references(() => tasksTable.id, { onDelete: "cascade" }),

  completed: boolean(UserTaskColumn.COMPLETED).default(false).notNull(),
  completedAt: timestamp(UserTaskColumn.COMPLETED_AT, { withTimezone: true }),

  createdAt: timestamp(UserTaskColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp(UserTaskColumn.UPDATED_AT, { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});
