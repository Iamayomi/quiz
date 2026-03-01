import { Injectable } from "@nestjs/common";
import { ActivityEventRepository } from "@/infrastructure";
import { LogActivityEventDto } from "@/presentation/game/dtos";
import { StructuredLogger } from "@/common";
import { createInternalError, ResponseBuilder } from "@/common/responses";
import { ActivityEvent } from "../entities";
import { ActivityEventResponse } from "../interfaces";

@Injectable()
export class LogActivityEventUseCase {
  private readonly logger = new StructuredLogger(LogActivityEventUseCase.name);

  constructor(
    private readonly activityEventRepository: ActivityEventRepository
  ) {}

  async execute(
    payload: LogActivityEventDto & { user_id: string }
  ): Promise<ActivityEventResponse> {
    try {
      const userId = payload.user_id;
      this.logger.info("Executing Log Activity Event ", { userId });
      const result = await (async () => {
        const event = ActivityEvent.create({
          user_id: userId,
          event_type: payload.event_type,
          metadata: payload.metadata ?? {},
        });
        return this.activityEventRepository.createEntity(event);
      })();
      this.logger.info("Log Activity Event executed successfully");
      return ResponseBuilder.success<ActivityEventResponse>(
        result.toJSON() as ActivityEventResponse,
        "Activity event logged successfully",
        201
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute Log Activity Event",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ActivityEventResponse>(
        createInternalError("Failed to log activity event")
      );
    }
  }
}
