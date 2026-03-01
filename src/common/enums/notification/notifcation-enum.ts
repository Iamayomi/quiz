export enum NotificationChannel {
  PUSH = "push",
  EMAIL = "email",
  IN_APP = "in_app",
  SMS = "sms",
}

export enum NotificationStatus {
  PENDING = "pending",
  SENT = "sent",
  FAILED = "failed",
  SCHEDULED = "scheduled",
}

export enum NotificationDigestFrequency {
  REALTIME = "realtime",
  DAILY = "daily",
  WEEKLY = "weekly",
  OFF = "off",
}
