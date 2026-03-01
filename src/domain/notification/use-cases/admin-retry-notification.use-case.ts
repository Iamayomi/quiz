import { Injectable } from "@nestjs/common";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  NotificationChannel,
  NotificationStatus,
  ResponseBuilder,
  StructuredLogger,
} from "@/common";
import {
  NotificationQueueService,
  NotificationRepository,
} from "@/infrastructure";
import { AdminNotificationIdDto } from "@/presentation/notification/dto";
import { AdminRetryNotificationResponse } from "../interfaces";

@Injectable()
export class AdminRetryNotificationUseCase {
  private readonly logger = new StructuredLogger(
    AdminRetryNotificationUseCase.name
  );

  constructor(
    private readonly notificationRepository: NotificationRepository,
    private readonly notificationQueueService: NotificationQueueService
  ) {}

  async execute(
    payload: AdminNotificationIdDto
  ): Promise<AdminRetryNotificationResponse> {
    try {
      const notification = await this.notificationRepository.findById(
        payload.notification_id
      );

      if (!notification) {
        return ResponseBuilder.error<AdminRetryNotificationResponse>(
          createNotFoundError("Notification", "notification_id")
        );
      }

      if (notification.status === NotificationStatus.SENT) {
        return ResponseBuilder.error<AdminRetryNotificationResponse>(
          createBadRequestError("Cannot retry a sent notification", "status")
        );
      }

      await this.notificationRepository.updateById(notification.id, {
        status: NotificationStatus.PENDING,
        scheduledAt: null,
        sentAt: null,
      });

      await this.notificationQueueService.enqueue(
        {
          notificationId: notification.id,
          userId: notification.userId,
          channel: notification.sentVia as NotificationChannel,
        },
        {
          jobId: `notification:${notification.id}:retry:${Date.now()}`,
        }
      );

      return ResponseBuilder.success<AdminRetryNotificationResponse>(
        {
          notification_id: notification.id,
          queued: true,
        },
        "Notification queued for retry",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to retry notification",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<AdminRetryNotificationResponse>(
        createInternalError("Failed to retry notification")
      );
    }
  }
}
