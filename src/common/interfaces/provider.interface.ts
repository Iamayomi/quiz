/**
 * Template data structure for notifications
 * Used by ProviderService to send notifications across different channels
 */
export interface NotificationTemplateData {
  subject?: string;
  html?: string;
  text?: string;
  title?: string;
  body?: string;
  data?: Record<string, string>;
  [key: string]: any;
}

export interface IPushProvider {
  sendPush(
    token: string,
    title: string,
    body: string,
    data?: Record<string, string>
  ): Promise<string>;
}
