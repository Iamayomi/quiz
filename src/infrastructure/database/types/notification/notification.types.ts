import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { notificationsTable } from "@/infrastructure/database/schema";

export type Notification = InferSelectModel<typeof notificationsTable>;

export type NewNotification = InferInsertModel<typeof notificationsTable>;
