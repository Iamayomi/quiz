import { Injectable } from "@nestjs/common";
import {
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
  StructuredLogger,
} from "@/common";
import { NotificationTemplateRepository } from "@/infrastructure";
import { AdminNotificationTemplateIdDto } from "@/presentation/notification/dto";
import { AdminDeleteNotificationTemplateResponse } from "../interfaces";

@Injectable()
export class AdminDeleteNotificationTemplateUseCase {
  private readonly logger = new StructuredLogger(
    AdminDeleteNotificationTemplateUseCase.name
  );

  constructor(
    private readonly templateRepository: NotificationTemplateRepository
  ) {}

  async execute(
    payload: AdminNotificationTemplateIdDto
  ): Promise<AdminDeleteNotificationTemplateResponse> {
    try {
      const deleted = await this.templateRepository.hardDelete(
        payload.template_id
      );

      if (!deleted) {
        return ResponseBuilder.error<AdminDeleteNotificationTemplateResponse>(
          createNotFoundError("Notification template", "template_id")
        );
      }

      return ResponseBuilder.success<AdminDeleteNotificationTemplateResponse>(
        {
          template_id: payload.template_id,
          deleted: true,
        },
        "Notification template deleted",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to delete notification template",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<AdminDeleteNotificationTemplateResponse>(
        createInternalError("Failed to delete notification template")
      );
    }
  }
}
