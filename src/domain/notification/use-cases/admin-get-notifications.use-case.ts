import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { createInternalError, ResponseBuilder } from "@/common/responses";
import { NotificationRepository } from "@/infrastructure";
import { AdminGetNotificationsDto } from "@/presentation/notification/dto";
import { AdminGetNotificationsResponse } from "../interfaces";

@Injectable()
export class AdminGetNotificationsUseCase {
  private readonly logger = new StructuredLogger(
    AdminGetNotificationsUseCase.name
  );

  constructor(
    private readonly notificationRepository: NotificationRepository
  ) {}

  async execute(
    payload: AdminGetNotificationsDto
  ): Promise<AdminGetNotificationsResponse> {
    try {
      const page = payload.page || 1;
      const limit = payload.limit || 20;
      const { rows, total } =
        await this.notificationRepository.listAdminNotifications({
          page,
          limit,
          userId: payload.user_id,
          status: payload.status,
          channel: payload.channel,
          eventKey: payload.event_key,
          from: payload.from,
          to: payload.to,
          search: payload.search,
        });

      const totalCount = Number(total ?? 0);
      const totalPages = Math.ceil(totalCount / limit);

      return ResponseBuilder.success<AdminGetNotificationsResponse>(
        {
          notifications: rows.map(row => ({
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
          })),
          total_count: totalCount,
          page,
          limit,
          total_pages: totalPages,
          has_next_page: page < totalPages,
          has_previous_page: page > 1,
          request: payload,
        },
        "Notifications fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch notifications",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<AdminGetNotificationsResponse>(
        createInternalError("Failed to fetch notifications")
      );
    }
  }
}
