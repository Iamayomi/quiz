import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { userNotificationSettingsTable } from "@/infrastructure/database/schema";

export type UserNotificationSetting = InferSelectModel<
  typeof userNotificationSettingsTable
>;

export type NewUserNotificationSetting = InferInsertModel<
  typeof userNotificationSettingsTable
>;
