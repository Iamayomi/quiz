import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { userTasksTable } from "@/infrastructure/database/schema";

export type UserTask = InferSelectModel<typeof userTasksTable>;
export type NewUserTask = InferInsertModel<typeof userTasksTable>;
