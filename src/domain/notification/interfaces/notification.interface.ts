import { NotificationChannel, NotificationStatus } from "@/common";

export interface NotificationTemplateResponse {
  id: string;
  event_key: string;
  channel: NotificationChannel;
  title?: string | null;
  subject?: string | null;
  body: string;
  cta_text?: string | null;
  cta_url?: string | null;
  variables?: Record<string, string>;
  created_at: Date;
  updated_at: Date;
}

export interface AdminGetNotificationTemplatesResponse {
  templates: NotificationTemplateResponse[];
  total_count: number;
  page: number;
  limit: number;
  total_pages: number;
  has_next_page: boolean;
  has_previous_page: boolean;
  request?: Record<string, any>;
}

export interface AdminUpsertNotificationTemplateResponse {
  template: NotificationTemplateResponse;
}

export interface AdminDeleteNotificationTemplateResponse {
  template_id: string;
  deleted: boolean;
}

export interface NotificationResponse {
  id: string;
  user_id: string;
  user_email?: string | null;
  event_key?: string | null;
  template_id?: string | null;
  channel: NotificationChannel;
  status: NotificationStatus;
  title?: string | null;
  body: string;
  metadata?: Record<string, any>;
  scheduled_at?: Date | null;
  sent_at?: Date | null;
  error?: string | null;
  created_at: Date;
}

export interface AdminGetNotificationsResponse {
  notifications: NotificationResponse[];
  total_count: number;
  page: number;
  limit: number;
  total_pages: number;
  has_next_page: boolean;
  has_previous_page: boolean;
  request?: Record<string, any>;
}

export interface AdminGetNotificationResponse {
  notification: NotificationResponse;
}

export interface AdminRetryNotificationResponse {
  notification_id: string;
  queued: boolean;
}

export interface NotificationStatusSummary {
  status: NotificationStatus;
  count: number;
}

export interface NotificationChannelSummary {
  channel: NotificationChannel;
  count: number;
}

export interface NotificationEventSummary {
  event_key: string | null;
  count: number;
}

export interface NotificationDailySummary {
  date: string;
  total: number;
  sent: number;
  failed: number;
}

export interface AdminNotificationAnalyticsResponse {
  totals: {
    total: number;
    sent: number;
    failed: number;
    pending: number;
    scheduled: number;
  };
  by_status: NotificationStatusSummary[];
  by_channel: NotificationChannelSummary[];
  by_event_key: NotificationEventSummary[];
  daily: NotificationDailySummary[];
  range: {
    from: string | null;
    to: string | null;
  };
  request?: Record<string, any>;
}
