import { Injectable } from "@nestjs/common";
import {
  StructuredLogger,
  createInternalError,
  createRequiredError,
  ResponseBuilder,
} from "@/common";
import { AsistantSettingsRepository } from "@/infrastructure";
import {
  UpdateAsistantSettingsRequest,
  UpdateAsistantSettingsResponse,
} from "../interfaces";

@Injectable()
export class UpdateAsistantSettingsUseCase {
  private readonly logger = new StructuredLogger(
    UpdateAsistantSettingsUseCase.name
  );

  constructor(
    private readonly asistantSettingsRepository: AsistantSettingsRepository
  ) {}

  async execute(
    payload: UpdateAsistantSettingsRequest
  ): Promise<UpdateAsistantSettingsResponse> {
    try {
      this.logger.debug("Executing Update Asistant Settings with payload", {
        user_id: payload.user_id,
        auto_learn: payload.auto_learn ?? null,
        collect_feedback: payload.collect_feedback ?? null,
        confidence_threshold: payload.confidence_threshold ?? null,
      });

      if (!payload?.user_id) {
        this.logger.warn(
          "Update Asistant Settings failed: Missing user_id in payload",
          {
            user_id: payload.user_id,
          }
        );
        return ResponseBuilder.error<UpdateAsistantSettingsResponse>(
          createRequiredError("user_id")
        );
      }

      this.logger.debug("Executing Update Asistant Settings", {
        user_id: payload.user_id,
        auto_learn: payload.auto_learn ?? null,
        collect_feedback: payload.collect_feedback ?? null,
        confidence_threshold: payload.confidence_threshold ?? null,
      });

      const settings = await this.asistantSettingsRepository.upsertByUserId(
        payload.user_id,
        {
          auto_learn: payload.auto_learn,
          collect_feedback: payload.collect_feedback,
          confidence_threshold: payload.confidence_threshold,
        }
      );

      this.logger.debug("Asistant settings updated", {
        user_id: payload.user_id,
        settings_id: settings.id,
      });

      return ResponseBuilder.success<UpdateAsistantSettingsResponse>(
        { settings: settings.toJSON() },
        "Asistant settings updated successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to update Asistant settings",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<UpdateAsistantSettingsResponse>(
        createInternalError("Failed to update Asistant settings")
      );
    }
  }
}
