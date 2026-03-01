import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import {
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";
import { NotificationRepository } from "@/infrastructure";
import { AdminNotificationIdDto } from "@/presentation/notification/dto";
import { AdminGetNotificationResponse } from "../interfaces";

@Injectable()
export class AdminGetNotificationUseCase {
  private readonly logger = new StructuredLogger(
    AdminGetNotificationUseCase.name
  );

  constructor(
    private readonly notificationRepository: NotificationRepository
  ) {}

  async execute(
    payload: AdminNotificationIdDto
  ): Promise<AdminGetNotificationResponse> {
    try {
      const row = await this.notificationRepository.findAdminNotificationById(
        payload.notification_id
      );
      if (!row) {
        return ResponseBuilder.error<AdminGetNotificationResponse>(
          createNotFoundError("Notification", "notification_id")
        );
      }

      return ResponseBuilder.success<AdminGetNotificationResponse>(
        {
          notification: {
            id: row.id,
            user_id: row.user_id,
            user_email: row.user_email ?? null,
            event_key: row.event_key ?? null,
            template_id: row.template_id ?? null,
            channel: row.channel,
            status: row.status,
            title: row.title ?? null,
            body: row.body,
            metadata: (row.metadata ?? {}) as Record<string, any>,
            scheduled_at: row.scheduled_at ?? null,
            sent_at: row.sent_at ?? null,
            error: row.error ?? null,
            created_at: row.created_at,
          },
        },
        "Notification fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch notification",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<AdminGetNotificationResponse>(
        createInternalError("Failed to fetch notification")
      );
    }
  }
}
