import { NotificationChannel } from "@/common";

export interface NotificationJobPayload {
  notificationId: string;
  userId: string;
  channel: NotificationChannel;
}

export interface NotificationJobOptions {
  delayMs?: number;
  jobId?: string;
  attempts?: number;
}
