import {
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Job, Worker } from "bullmq";
import * as admin from "firebase-admin";
import { EnvironmentConfig, FIREBASE_ADMIN } from "@/config";
import { NotificationChannel, NotificationStatus } from "@/common";
import { NOTIFICATION_QUEUE_NAME } from "./notification.constants";
import { NotificationJobPayload } from "./notification.types";
import { MailtrapEmailService } from "@/infrastructure/provider/mailtrap";
import {
  NotificationRepository,
  UserRepository,
} from "@/infrastructure/database/repository";

@Injectable()
export class NotificationWorkerService
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(NotificationWorkerService.name);
  private worker?: Worker<NotificationJobPayload>;

  constructor(
    private readonly configService: ConfigService<EnvironmentConfig>,
    private readonly mailtrapEmailService: MailtrapEmailService,
    private readonly notificationRepository: NotificationRepository,
    private readonly userRepository: UserRepository,
    @Inject(FIREBASE_ADMIN) private readonly firebaseAdmin: typeof admin
  ) {}

  onModuleInit() {
    const redis = this.configService.get("cache.redis", { infer: true });
    if (!redis?.uri) {
      this.logger.warn(
        "Redis configuration missing; notification worker disabled."
      );
      return;
    }

    const connection = this.buildConnection(redis);

    this.worker = new Worker<NotificationJobPayload>(
      NOTIFICATION_QUEUE_NAME,
      job => this.process(job),
      {
        connection,
        concurrency: 5,
      }
    );

    this.worker.on("completed", job => {
      this.logger.debug(`Notification job completed: ${job.id}`);
    });

    this.worker.on("failed", (job, err) => {
      this.logger.error(`Notification job failed: ${job?.id}`, err);
    });
  }

  private buildConnection(config: {
    uri: string;
    password?: string;
    db: number;
    connect_timeout: number;
    lazy_connect: boolean;
    max_retries_per_request: number;
    retry_delay_on_failover: number;
  }) {
    const url = new URL(config.uri);
    const dbFromPath = url.pathname
      ? Number(url.pathname.replace("/", ""))
      : undefined;
    const db = Number.isNaN(dbFromPath) ? config.db : dbFromPath;

    return {
      host: url.hostname,
      port: url.port ? Number(url.port) : 6379,
      username: url.username || undefined,
      password: url.password || config.password,
      db: db ?? undefined,
      connectTimeout: config.connect_timeout,
      lazyConnect: config.lazy_connect,
      maxRetriesPerRequest: config.max_retries_per_request,
      retryDelayOnFailover: config.retry_delay_on_failover,
    };
  }

  private async process(job: Job<NotificationJobPayload>) {
    const { notificationId, userId, channel } = job.data;

    const notification =
      await this.notificationRepository.findById(notificationId);
    if (!notification) {
      this.logger.warn(`Notification ${notificationId} not found`);
      return;
    }

    if (notification.status === NotificationStatus.SENT) {
      return;
    }

    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error(`User ${userId} not found for notification`);
    }

    try {
      switch (channel) {
        case NotificationChannel.EMAIL:
          await this.mailtrapEmailService.sendEmail(user.email, {
            subject: notification.title ?? "Notification",
            text: this.toPlainText(notification.body),
            html: this.toHtml(notification.body),
          });
          break;
        case NotificationChannel.IN_APP:
        case NotificationChannel.PUSH:
          await this.sendFirebaseNotification(
            notificationId,
            userId,
            notification
          );
          break;
        default:
          throw new Error(`Unsupported notification channel: ${channel}`);
      }

      await this.notificationRepository.markSent(notificationId);
    } catch (error) {
      const attempts = job.opts.attempts ?? 1;
      const isLastAttempt = job.attemptsMade + 1 >= attempts;

      if (isLastAttempt) {
        await this.notificationRepository.markFailed(
          notificationId,
          error instanceof Error ? error.message : String(error),
          notification.metadata ?? {}
        );
      }
      throw error;
    }
  }

  private async sendFirebaseNotification(
    notificationId: string,
    userId: string,
    notification: {
      title: string | null;
      body: string;
      eventKey: string | null;
      metadata?: Record<string, any>;
    }
  ) {
    const message: admin.messaging.Message = {
      topic: `user_${userId}`,
      notification: {
        title: notification.title ?? "Notification",
        body: notification.body,
      },
      data: this.stringifyData({
        notification_id: notificationId,
        event_key: notification.eventKey ?? null,
        ...(notification.metadata ?? {}),
      }),
    };

    await this.firebaseAdmin.messaging().send(message);
  }

  private stringifyData(data: Record<string, any>) {
    const result: Record<string, string> = {};
    Object.entries(data).forEach(([key, value]) => {
      if (value === undefined || value === null) return;
      result[key] = typeof value === "string" ? value : JSON.stringify(value);
    });
    return result;
  }

  private toHtml(body: string) {
    return this.looksLikeHtml(body) ? body : body.replace(/\n/g, "<br />");
  }

  private toPlainText(body: string) {
    if (!this.looksLikeHtml(body)) return body;
    const stripped = body.replace(/<[^>]*>/g, " ");
    return stripped.replace(/\s+/g, " ").trim();
  }

  private looksLikeHtml(body: string) {
    return /<\/?[a-z][\s\S]*>/i.test(body);
  }

  async onModuleDestroy() {
    await this.worker?.close();
  }
}
