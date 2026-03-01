import {
  NotificationChannel,
  NotificationDigestFrequency,
  NotificationStatus,
  PgEnumName,
} from "@/common";
import { pgEnum } from "drizzle-orm/pg-core";

export const notificationChannelEnum = pgEnum(
  PgEnumName.NOTIFICATION_CHANNEL,
  NotificationChannel
);

export const notificationStatusEnum = pgEnum(
  PgEnumName.NOTIFICATION_STATUS,
  NotificationStatus
);

export const notificationDigestFrequencyEnum = pgEnum(
  PgEnumName.NOTIFICATION_DIGEST_FREQUENCY,
  NotificationDigestFrequency
);
