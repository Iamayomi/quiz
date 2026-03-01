import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { createInternalError, ResponseBuilder } from "@/common/responses";
import { NotificationTemplateRepository } from "@/infrastructure";
import { AdminGetNotificationTemplatesDto } from "@/presentation/notification/dto";
import { AdminGetNotificationTemplatesResponse } from "../interfaces";

@Injectable()
export class AdminGetNotificationTemplatesUseCase {
  private readonly logger = new StructuredLogger(
    AdminGetNotificationTemplatesUseCase.name
  );

  constructor(
    private readonly templateRepository: NotificationTemplateRepository
  ) {}

  async execute(
    payload: AdminGetNotificationTemplatesDto
  ): Promise<AdminGetNotificationTemplatesResponse> {
    try {
      const page = payload.page || 1;
      const limit = payload.limit || 20;
      const { rows, total } =
        await this.templateRepository.listAdminTemplates({
          page,
          limit,
          channel: payload.channel,
          eventKey: payload.event_key,
          search: payload.search,
        });

      const totalCount = Number(total ?? 0);
      const totalPages = Math.ceil(totalCount / limit);

      return ResponseBuilder.success<AdminGetNotificationTemplatesResponse>(
        {
          templates: rows.map(row => ({
            id: row.id,
            event_key: row.event_key,
            channel: row.channel,
            title: row.title ?? null,
            subject: row.subject ?? null,
            body: row.body,
            cta_text: row.cta_text ?? null,
            cta_url: row.cta_url ?? null,
            variables: (row.variables ?? {}) as Record<string, string>,
            created_at: row.created_at,
            updated_at: row.updated_at,
          })),
          total_count: totalCount,
          page,
          limit,
          total_pages: totalPages,
          has_next_page: page < totalPages,
          has_previous_page: page > 1,
          request: payload,
        },
        "Notification templates fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch notification templates",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<AdminGetNotificationTemplatesResponse>(
        createInternalError("Failed to fetch notification templates")
      );
    }
  }
}
