import { NotificationSettings } from "../interfaces";

export const DEFAULT_NOTIFICATION: NotificationSettings = {
  all_notification_enabled: true,
  community: {
    dicussion_replies: true,
    study_group_activity: true,
  },
  delivery_method: {
    push_enabled: true,
    email_enabled: true,
    quiet_hour: {
      enabled: false,
      hours_start: "22:00",
      hours_end: "07:00",
    },
  },
  content_update: {
    new_lessons: true,
    exam_date_update: false,
    tips_tricks: false,
  },
};
