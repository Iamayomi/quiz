import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { notificationPreferencesTable } from "@/infrastructure/database/schema";

export type NotificationPreference = InferSelectModel<
  typeof notificationPreferencesTable
>;

export type NewNotificationPreference = InferInsertModel<
  typeof notificationPreferencesTable
>;
