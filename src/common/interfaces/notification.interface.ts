export interface NotificationQuietHours {
  enabled: boolean;
  hours_start: Date | string; // Account for JSON serialization
  hours_end: Date | string;
}

export interface NotificationDeliveryMethod {
  push_enabled: boolean;
  email_enabled: boolean;
  quiet_hour: NotificationQuietHours;
}

export interface NotificationCommunitySettings {
  dicussion_replies: boolean;
  study_group_activity: boolean;
}

export interface NotificationContentUpdateSettings {
  new_lessons: boolean;
  exam_date_update: boolean;
  tips_tricks: boolean;
}

export interface NotificationSettings {
  all_notification_enabled: boolean;
  community: NotificationCommunitySettings;
  delivery_method: NotificationDeliveryMethod;
  content_update: NotificationContentUpdateSettings;
}
