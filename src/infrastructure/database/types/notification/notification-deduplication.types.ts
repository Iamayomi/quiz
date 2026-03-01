import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { notificationDeduplicationTable } from "@/infrastructure/database/schema";

export type NotificationDeduplication = InferSelectModel<
  typeof notificationDeduplicationTable
>;
export type NewNotificationDeduplication = InferInsertModel<
  typeof notificationDeduplicationTable
>;
