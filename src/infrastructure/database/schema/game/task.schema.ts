import { PgEnumName, PgTableName, TaskColumn, TaskType } from "@/common";
import {
  boolean,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const taskTypeEnum = pgEnum(PgEnumName.TASK_TYPE, TaskType);

export const tasksTable = pgTable(PgTableName.TASKS, {
  id: uuid(TaskColumn.ID).primaryKey().defaultRandom(),

  title: text(TaskColumn.TITLE).notNull(),
  taskType: taskTypeEnum(TaskColumn.TASK_TYPE).notNull(),
  xpReward: integer(TaskColumn.XP_REWARD).notNull(),
  isRepeatable: boolean(TaskColumn.IS_REPEATABLE).default(false).notNull(),
  isActive: boolean(TaskColumn.ACTIVE).default(true).notNull(),

  createdAt: timestamp(TaskColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp(TaskColumn.UPDATED_AT, { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});
