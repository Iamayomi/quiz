import {
  NotificationChannel,
  NotificationDigestFrequency,
} from "@/common/enums";

export interface NotificationEventDefinition {
  defaultChannels: NotificationChannel[];
  digestFrequency?: NotificationDigestFrequency;
  description?: string;
  critical?: boolean;
}

/**
 * Notification Event Mapping
 * Add new events here to drive defaults and templates.
 */
export const NOTIFICATION_EVENT_MAP: Record<
  string,
  NotificationEventDefinition
> = {
  "auth.password_reset": {
    defaultChannels: [NotificationChannel.EMAIL],
    description: "Password reset and account recovery prompts.",
    critical: true,
  },
  "auth.email_verification": {
    defaultChannels: [NotificationChannel.EMAIL],
    description: "Email verification one-time passcodes.",
    critical: true,
  },
  "auth.login_otp": {
    defaultChannels: [NotificationChannel.EMAIL],
    description: "Login verification one-time passcodes.",
    critical: true,
  },
  "auth.login_alert": {
    defaultChannels: [NotificationChannel.EMAIL, NotificationChannel.PUSH],
    description: "Security alerts for new or unusual logins.",
  },
  "users.welcome": {
    defaultChannels: [NotificationChannel.EMAIL],
    description: "Welcome and onboarding updates.",
  },
  "users.profile_update": {
    defaultChannels: [NotificationChannel.IN_APP],
    description: "Profile and account setting confirmations.",
  },
  "exams.exam_reminder": {
    defaultChannels: [NotificationChannel.PUSH, NotificationChannel.IN_APP],
    description: "Upcoming exam reminders and deadlines.",
  },
  "exams.exam_result": {
    defaultChannels: [NotificationChannel.IN_APP, NotificationChannel.EMAIL],
    description: "Exam results and performance updates.",
  },
  "study.daily_reminder": {
    defaultChannels: [NotificationChannel.PUSH],
    description: "Daily study reminders based on user schedule.",
  },
  "study.weekly_progress": {
    defaultChannels: [NotificationChannel.EMAIL],
    digestFrequency: NotificationDigestFrequency.WEEKLY,
    description: "Weekly progress summaries and insights.",
  },
  "forum.discussion_reply": {
    defaultChannels: [NotificationChannel.PUSH, NotificationChannel.IN_APP],
    description: "Replies and mentions in forum discussions.",
  },
  "forum.thread_mention": {
    defaultChannels: [NotificationChannel.PUSH, NotificationChannel.IN_APP],
    description: "Mentions and thread activity updates.",
  },
  "subscription.expiring_soon": {
    defaultChannels: [NotificationChannel.EMAIL, NotificationChannel.IN_APP],
    description: "Subscription expiry and renewal reminders.",
  },
  "subscription.invoice": {
    defaultChannels: [NotificationChannel.EMAIL],
    description: "Subscription payment receipts and invoices.",
  },
  "subscription.renewed": {
    defaultChannels: [NotificationChannel.EMAIL],
    description: "Confirmation of successful renewal.",
  },
  "payment.payment_due": {
    defaultChannels: [NotificationChannel.EMAIL, NotificationChannel.IN_APP],
    description: "Payment due and billing reminders.",
  },
  "payment.payment_success": {
    defaultChannels: [NotificationChannel.EMAIL],
    description: "Payment success receipts and confirmations.",
  },
  "ai_assistant.tip": {
    defaultChannels: [NotificationChannel.IN_APP],
    description: "AI assistant tips and study recommendations.",
  },
  "ai_assistant.summary": {
    defaultChannels: [NotificationChannel.EMAIL],
    digestFrequency: NotificationDigestFrequency.DAILY,
    description: "Daily AI-generated study summaries.",
  },
  "system.maintenance_alert": {
    defaultChannels: [NotificationChannel.EMAIL, NotificationChannel.IN_APP],
    description: "Planned maintenance and downtime notices.",
  },
  "system.feature_update": {
    defaultChannels: [NotificationChannel.IN_APP],
    description: "New feature announcements and updates.",
  },
  "admin.invite": {
    defaultChannels: [NotificationChannel.EMAIL],
    description: "Admin portal invitation emails.",
    critical: true,
  },
};
