import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { DataUsageRepository, UserRepository } from "@/infrastructure";
import { RecordDataUsageDto } from "@/presentation/data-usage/dtos";
import { DataUsageEvent } from "../entities";
import { DataUsageEventResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

@Injectable()
export class RecordDataUsageUseCase {
  private readonly logger = new StructuredLogger(RecordDataUsageUseCase.name);

  constructor(
    private readonly dataUsageRepository: DataUsageRepository,
    private readonly userRepository: UserRepository
  ) {}

  async execute(
    payload: RecordDataUsageDto & { user_id?: string }
  ): Promise<DataUsageEventResponse> {
    try {
      if (!payload.user_id) {
        this.logger.warn("Missing user_id in request payload", {
          user_id: payload.user_id,
        });
        return ResponseBuilder.error<DataUsageEventResponse>(
          createRequiredError("user_id", "RecordDataUsage")
        );
      }

      if (!payload.device_id || payload.device_id.trim().length === 0) {
        this.logger.warn("Missing device_id in request payload", {
          device_id: payload.device_id,
        });
        return ResponseBuilder.error<DataUsageEventResponse>(
          createBadRequestError("Device ID is required", "device_id")
        );
      }

      const user = await this.userRepository.findById(payload.user_id);
      if (!user) {
        this.logger.warn("User not found for given user_id", {
          user_id: payload.user_id,
        });
        return ResponseBuilder.error<DataUsageEventResponse>(
          createNotFoundError("User", "user_id")
        );
      }

      const eventEntity = DataUsageEvent.create({
        user_id: payload.user_id,
        device_id: payload.device_id,
        feature: payload.feature,
        direction: payload.direction,
        bytes: payload.bytes,
        occurred_at: payload.occurred_at
          ? new Date(payload.occurred_at)
          : new Date(),
        meta: payload.meta ?? {},
      });

      const event = await this.dataUsageRepository.createEntity(eventEntity);

      this.logger.info("Data usage event recorded", {
        eventId: event.id,
        userId: payload.user_id,
        deviceId: payload.device_id,
      });

      return ResponseBuilder.success<DataUsageEventResponse>(
        event.toJSON(),
        "Data usage recorded successfully",
        201
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to record data usage",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<DataUsageEventResponse>(
        createInternalError("Failed to record data usage")
      );
    }
  }
}
