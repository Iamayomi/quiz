import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { notificationTemplatesTable } from "@/infrastructure/database/schema";

export type NotificationTemplate = InferSelectModel<
  typeof notificationTemplatesTable
>;

export type NewNotificationTemplate = InferInsertModel<
  typeof notificationTemplatesTable
>;
