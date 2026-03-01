import { Injectable, Logger, OnModuleDestroy } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Queue } from "bullmq";
import { EnvironmentConfig } from "@/config";
import {
  NOTIFICATION_JOB_NAME,
  NOTIFICATION_QUEUE_NAME,
} from "./notification.constants";
import {
  NotificationJobOptions,
  NotificationJobPayload,
} from "./notification.types";

@Injectable()
export class NotificationQueueService implements OnModuleDestroy {
  private readonly logger = new Logger(NotificationQueueService.name);
  private readonly queue: Queue<NotificationJobPayload>;

  constructor(
    private readonly configService: ConfigService<EnvironmentConfig>
  ) {
    const redis = this.configService.get("cache.redis", { infer: true });
    if (!redis?.uri) {
      throw new Error("Redis configuration missing for notification queue");
    }

    const connection = this.buildConnection(redis);

    this.queue = new Queue<NotificationJobPayload>(NOTIFICATION_QUEUE_NAME, {
      connection,
      defaultJobOptions: {
        removeOnComplete: true,
        removeOnFail: 100,
        attempts: 3,
        backoff: { type: "exponential", delay: 5000 },
      },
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

  async enqueue(
    payload: NotificationJobPayload,
    options: NotificationJobOptions = {}
  ) {
    const delay = options.delayMs ?? 0;

    const jobOptions: { delay: number; jobId?: string; attempts?: number } = {
      delay,
      jobId: options.jobId,
    };

    if (options.attempts !== undefined) {
      jobOptions.attempts = options.attempts;
    }

    const job = await this.queue.add(
      NOTIFICATION_JOB_NAME,
      payload,
      jobOptions
    );

    this.logger.debug(`Queued notification job ${job.id}`);
    return job;
  }

  async onModuleDestroy() {
    await this.queue.close();
  }
}
