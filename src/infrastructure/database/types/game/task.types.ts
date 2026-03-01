import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { tasksTable } from "@/infrastructure/database/schema";

export type Task = InferSelectModel<typeof tasksTable>;
export type NewTask = InferInsertModel<typeof tasksTable>;
