import { Injectable, Logger } from "@nestjs/common";
import { Inject } from "@nestjs/common";
import { and, eq } from "drizzle-orm";
import { DRIZZLE_DB } from "@/config";
import type { DrizzleDb } from "@/infrastructure/database/database.types";
import {
  notificationPreferencesTable,
  notificationTemplatesTable,
  userNotificationSettingsTable,
} from "@/infrastructure/database/schema";
import {
  NotificationChannel,
  NotificationDigestFrequency,
  NotificationStatus,
  NOTIFICATION_EVENT_MAP,
} from "@/common";
import { NotificationQueueService } from "./notification-queue.service";
import {
  NotificationRepository,
  NotificationTemplateRepository,
} from "@/infrastructure/database/repository";

interface DispatchNotificationEventInput {
  eventKey: string;
  userId: string;
  metadata?: Record<string, any>;
  variables?: Record<string, string | number>;
  channels?: NotificationChannel[];
  scheduledAt?: Date;
}

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    @Inject(DRIZZLE_DB) private readonly db: DrizzleDb,
    private readonly notificationQueue: NotificationQueueService,
    private readonly notificationTemplateRepository: NotificationTemplateRepository,
    private readonly notificationRepository: NotificationRepository
  ) {}

  async dispatchEvent(input: DispatchNotificationEventInput) {
    const definition = NOTIFICATION_EVENT_MAP[input.eventKey];
    if (!definition) {
      this.logger.warn(`Unknown notification event: ${input.eventKey}`);
      return { queued: 0, skipped: 1 };
    }

    const isCritical = definition.critical === true;
    const preferences = await this.loadPreferences(input.userId);

    if (!isCritical) {
      if (!preferences.allEnabled) {
        return { queued: 0, skipped: definition.defaultChannels.length };
      }

      const eventSetting = await this.loadEventSetting(
        input.userId,
        input.eventKey
      );
      if (eventSetting?.enabled === false) {
        return { queued: 0, skipped: definition.defaultChannels.length };
      }
    }

    const channels = Array.from(
      new Set(
        input.channels?.length ? input.channels : definition.defaultChannels
      )
    );

    const deliverableChannels = isCritical
      ? channels
      : channels.filter(channel => this.isChannelEnabled(channel, preferences));

    if (deliverableChannels.length === 0) {
      return { queued: 0, skipped: channels.length };
    }

    const isDigestable = Boolean(definition.digestFrequency);
    if (
      !isCritical &&
      isDigestable &&
      definition.digestFrequency !== NotificationDigestFrequency.REALTIME &&
      preferences.digestFrequency === NotificationDigestFrequency.OFF
    ) {
      return { queued: 0, skipped: deliverableChannels.length };
    }

    const scheduledAt = this.resolveScheduledAt({
      requested: input.scheduledAt,
      userDigest: preferences.digestFrequency,
      allowDigest: !isCritical && isDigestable,
    });

    const deliveryTime = isCritical
      ? (scheduledAt ?? new Date())
      : this.applyQuietHours(scheduledAt ?? new Date(), preferences);
    const shouldSchedule = deliveryTime.getTime() > Date.now();

    let queued = 0;
    for (const channel of deliverableChannels) {
      const template =
        await this.notificationTemplateRepository.findByEventKeyAndChannel(
          input.eventKey,
          channel
        );

      const content = this.renderContent({
        eventKey: input.eventKey,
        template,
        channel,
        variables: {
          ...(input.metadata ?? {}),
          ...(input.variables ?? {}),
        },
      });

      const status = shouldSchedule
        ? NotificationStatus.SCHEDULED
        : NotificationStatus.PENDING;

      const record = await this.notificationRepository.create({
        userId: input.userId,
        eventKey: input.eventKey,
        templateId: template?.id,
        title: content.title,
        body: content.body,
        sentVia: channel,
        status,
        metadata: {
          ...(input.metadata ?? {}),
          event_key: input.eventKey,
        },
        scheduledAt: shouldSchedule ? deliveryTime : null,
      });

      await this.notificationQueue.enqueue(
        {
          notificationId: record.id,
          userId: input.userId,
          channel,
        },
        {
          delayMs: Math.max(deliveryTime.getTime() - Date.now(), 0),
          jobId: `notification:${record.id}`,
        }
      );
      queued += 1;
    }

    return { queued, skipped: channels.length - queued };
  }

  private async loadPreferences(userId: string) {
    const prefs = await this.db
      .select()
      .from(notificationPreferencesTable)
      .where(eq(notificationPreferencesTable.userId, userId))
      .limit(1);

    const row = prefs[0];
    return {
      allEnabled: row?.allEnabled ?? true,
      pushEnabled: row?.pushEnabled ?? true,
      emailEnabled: row?.emailEnabled ?? true,
      inAppEnabled: row?.inAppEnabled ?? true,
      digestFrequency:
        row?.digestFrequency ?? NotificationDigestFrequency.WEEKLY,
      quietHoursEnabled: row?.quietHoursEnabled ?? false,
      quietHoursStart: row?.quietHoursStart ?? null,
      quietHoursEnd: row?.quietHoursEnd ?? null,
    };
  }

  private async loadEventSetting(userId: string, eventKey: string) {
    const settings = await this.db
      .select()
      .from(userNotificationSettingsTable)
      .where(
        and(
          eq(userNotificationSettingsTable.userId, userId),
          eq(userNotificationSettingsTable.eventKey, eventKey)
        )
      )
      .limit(1);
    return settings[0] ?? null;
  }

  private isChannelEnabled(
    channel: NotificationChannel,
    preferences: {
      pushEnabled: boolean;
      emailEnabled: boolean;
      inAppEnabled: boolean;
    }
  ) {
    switch (channel) {
      case NotificationChannel.PUSH:
        return preferences.pushEnabled;
      case NotificationChannel.EMAIL:
        return preferences.emailEnabled;
      case NotificationChannel.IN_APP:
        return preferences.inAppEnabled;
      default:
        return false;
    }
  }

  private resolveScheduledAt(params: {
    requested?: Date;
    userDigest: NotificationDigestFrequency;
    allowDigest: boolean;
  }): Date | null {
    if (params.requested) return params.requested;
    if (!params.allowDigest) {
      return null;
    }
    if (params.userDigest === NotificationDigestFrequency.REALTIME) {
      return null;
    }
    if (params.userDigest === NotificationDigestFrequency.OFF) {
      return null;
    }

    const target = new Date();
    target.setHours(8, 0, 0, 0);

    if (params.userDigest === NotificationDigestFrequency.DAILY) {
      if (target.getTime() <= Date.now()) {
        target.setDate(target.getDate() + 1);
      }
      return target;
    }

    if (params.userDigest === NotificationDigestFrequency.WEEKLY) {
      target.setDate(target.getDate() + 7);
      return target;
    }

    return null;
  }

  private applyQuietHours(
    baseTime: Date,
    prefs: {
      quietHoursEnabled: boolean;
      quietHoursStart: string | Date | null;
      quietHoursEnd: string | Date | null;
    }
  ): Date {
    if (
      !prefs.quietHoursEnabled ||
      !prefs.quietHoursStart ||
      !prefs.quietHoursEnd
    ) {
      return baseTime;
    }

    const start = this.parseTime(prefs.quietHoursStart);
    const end = this.parseTime(prefs.quietHoursEnd);
    if (!start || !end) return baseTime;

    const minutes = baseTime.getHours() * 60 + baseTime.getMinutes();
    const spansMidnight = start > end;
    const inQuietHours = spansMidnight
      ? minutes >= start || minutes < end
      : minutes >= start && minutes < end;

    if (!inQuietHours) return baseTime;

    const adjusted = new Date(baseTime);
    if (spansMidnight && minutes >= start) {
      adjusted.setDate(adjusted.getDate() + 1);
    }

    adjusted.setHours(Math.floor(end / 60), end % 60, 0, 0);
    return adjusted;
  }

  private parseTime(value: string | Date): number | null {
    if (value instanceof Date) {
      return value.getHours() * 60 + value.getMinutes();
    }

    const parts = value.split(":");
    if (parts.length < 2) return null;
    const hours = Number(parts[0]);
    const minutes = Number(parts[1]);
    if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;
    return hours * 60 + minutes;
  }

  private renderContent(params: {
    eventKey: string;
    template:
      | (typeof notificationTemplatesTable)["$inferSelect"]
      | null
      | undefined;
    channel: NotificationChannel;
    variables: Record<string, any>;
  }) {
    const fallbackTitle = this.toEventTitle(params.eventKey);
    const template = params.template;

    const baseTitle =
      params.channel === NotificationChannel.EMAIL
        ? (template?.subject ?? template?.title ?? fallbackTitle)
        : (template?.title ?? fallbackTitle);

    const baseBody =
      template?.body ?? `You have a new ${fallbackTitle} notification.`;

    return {
      title: this.renderTemplate(baseTitle, params.variables),
      body: this.renderTemplate(baseBody, params.variables),
    };
  }

  private renderTemplate(template: string, variables: Record<string, any>) {
    return template.replace(/\{(\w+)\}/g, (_, key) => {
      const value = variables[key];
      return value === undefined || value === null ? `{${key}}` : String(value);
    });
  }

  private toEventTitle(value: string) {
    const eventSegment = value.split(".").pop() ?? value;
    return eventSegment
      .split("_")
      .map(part => (part ? part[0].toUpperCase() + part.slice(1) : part))
      .join(" ");
  }
}
