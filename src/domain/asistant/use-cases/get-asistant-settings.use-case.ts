import { Injectable } from "@nestjs/common";
import {
  StructuredLogger,
  createInternalError,
  createRequiredError,
  ResponseBuilder,
} from "@/common";
import { AsistantSettingsRepository } from "@/infrastructure";
import { GetAsistantSettingsResponse } from "../interfaces";
import { AsistantSettingsEntity } from "../entities";

@Injectable()
export class GetAsistantSettingsUseCase {
  private readonly logger = new StructuredLogger(
    GetAsistantSettingsUseCase.name
  );

  constructor(
    private readonly asistantSettingsRepository: AsistantSettingsRepository
  ) {}

  async execute(userId: string): Promise<GetAsistantSettingsResponse> {
    this.logger.debug("Executing Get Asistant Settings", { user_id: userId });

    try {
      if (!userId) {
        this.logger.warn("Get Asistant Settings failed: Missing user_id", {
          user_id: userId,
        });
        return ResponseBuilder.error<GetAsistantSettingsResponse>(
          createRequiredError("user_id")
        );
      }

      let settings = await this.asistantSettingsRepository.findByUserId(userId);
      let created = false;
      if (!settings) {
        settings = await this.asistantSettingsRepository.createEntity(
          AsistantSettingsEntity.create({
            user_id: userId,
            auto_learn: true,
            collect_feedback: true,
            confidence_threshold: 85,
          })
        );
        created = true;
      }

      this.logger.debug("Asistant settings resolved", {
        user_id: userId,
        settings_id: settings.id,
        created,
      });

      return ResponseBuilder.success<GetAsistantSettingsResponse>(
        { settings: settings.toJSON() },
        "Asistant settings fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch Asistant settings",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<GetAsistantSettingsResponse>(
        createInternalError("Failed to fetch Asistant settings")
      );
    }
  }
}
