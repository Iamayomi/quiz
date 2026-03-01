import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { createInternalError, ResponseBuilder } from "@/common/responses";
import { NotificationRepository } from "@/infrastructure";
import { AdminNotificationAnalyticsDto } from "@/presentation/notification/dto";
import { AdminNotificationAnalyticsResponse } from "../interfaces";

@Injectable()
export class AdminGetNotificationAnalyticsUseCase {
  private readonly logger = new StructuredLogger(
    AdminGetNotificationAnalyticsUseCase.name
  );

  constructor(
    private readonly notificationRepository: NotificationRepository
  ) {}

  async execute(
    payload: AdminNotificationAnalyticsDto
  ): Promise<AdminNotificationAnalyticsResponse> {
    try {
      const analytics = await this.notificationRepository.getAdminAnalytics({
        from: payload.from,
        to: payload.to,
        eventKey: payload.event_key,
      });

      return ResponseBuilder.success<AdminNotificationAnalyticsResponse>(
        {
          ...analytics,
          range: {
            from: payload.from ?? null,
            to: payload.to ?? null,
          },
          request: payload,
        },
        "Notification analytics fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch notification analytics",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<AdminNotificationAnalyticsResponse>(
        createInternalError("Failed to fetch notification analytics")
      );
    }
  }
}
