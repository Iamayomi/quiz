import { Injectable } from "@nestjs/common";
import {
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
  StructuredLogger,
  NOTIFICATION_EVENT_MAP,
} from "@/common";
import { NotificationTemplateRepository } from "@/infrastructure";
import { AdminUpsertNotificationTemplateDto } from "@/presentation/notification/dto";
import { AdminUpsertNotificationTemplateResponse } from "../interfaces";

@Injectable()
export class AdminUpsertNotificationTemplateUseCase {
  private readonly logger = new StructuredLogger(
    AdminUpsertNotificationTemplateUseCase.name
  );

  constructor(
    private readonly templateRepository: NotificationTemplateRepository
  ) {}

  async execute(
    payload: AdminUpsertNotificationTemplateDto
  ): Promise<AdminUpsertNotificationTemplateResponse> {
    try {
      const eventKey = payload.event_key.trim();
      if (!eventKey) {
        return ResponseBuilder.error<AdminUpsertNotificationTemplateResponse>(
          createRequiredError("event_key")
        );
      }

      if (!NOTIFICATION_EVENT_MAP[eventKey]) {
        return ResponseBuilder.error<AdminUpsertNotificationTemplateResponse>(
          createNotFoundError("Notification event", "event_key")
        );
      }

      const existing = await this.templateRepository.findByEventKeyAndChannel(
        eventKey,
        payload.channel
      );

      if (!existing && !payload.body) {
        return ResponseBuilder.error<AdminUpsertNotificationTemplateResponse>(
          createRequiredError("body")
        );
      }

      const templatePayload = {
        eventKey,
        channel: payload.channel,
        title: payload.title ?? existing?.title ?? null,
        subject: payload.subject ?? existing?.subject ?? null,
        body: payload.body ?? existing?.body ?? "",
        ctaText: payload.cta_text ?? existing?.ctaText ?? null,
        ctaUrl: payload.cta_url ?? existing?.ctaUrl ?? null,
        variables: payload.variables ?? existing?.variables ?? {},
      };

      const saved = existing
        ? await this.templateRepository.updateById(existing.id, templatePayload)
        : await this.templateRepository.create(templatePayload);

      if (!saved) {
        return ResponseBuilder.error<AdminUpsertNotificationTemplateResponse>(
          createNotFoundError("Notification template", "template")
        );
      }

      return ResponseBuilder.success<AdminUpsertNotificationTemplateResponse>(
        {
          template: {
            id: saved.id,
            event_key: saved.eventKey ?? eventKey,
            channel: saved.channel,
            title: saved.title ?? null,
            subject: saved.subject ?? null,
            body: saved.body,
            cta_text: saved.ctaText ?? null,
            cta_url: saved.ctaUrl ?? null,
            variables: (saved.variables ?? {}) as Record<string, string>,
            created_at: saved.createdAt,
            updated_at: saved.updatedAt,
          },
        },
        existing
          ? "Notification template updated"
          : "Notification template created",
        existing ? 200 : 201
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to upsert notification template",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<AdminUpsertNotificationTemplateResponse>(
        createInternalError("Failed to upsert notification template")
      );
    }
  }
}
