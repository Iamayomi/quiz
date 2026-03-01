import { Injectable } from "@nestjs/common";
import {
  StructuredLogger,
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common";
import {
  AsistantFeedbackRepository,
  AsistantMessageRepository,
} from "@/infrastructure";
import {
  SubmitAsistantFeedbackRequest,
  SubmitAsistantFeedbackResponse,
} from "../interfaces";

import { AsistantFeedbackEntity } from "../entities";

@Injectable()
export class SubmitAsistantFeedbackUseCase {
  private readonly logger = new StructuredLogger(
    SubmitAsistantFeedbackUseCase.name
  );

  constructor(
    private readonly asistantFeedbackRepository: AsistantFeedbackRepository,
    private readonly asistantMessageRepository: AsistantMessageRepository
  ) {}

  async execute(
    payload: SubmitAsistantFeedbackRequest
  ): Promise<SubmitAsistantFeedbackResponse> {
    try {
      this.logger.debug("Executing Submit Asistant Feedback with payload", {
        payload: {
          ...payload,
          message_id: payload.message_id ?? null,
          rating: payload.rating ?? null,
          comment_length: payload.comment?.length ?? 0,
        },
      });
      if (!payload?.user_id) {
        this.logger.warn(
          "Submit Asistant Feedback failed: Missing user_id in payload",
          {
            user_id: payload.user_id,
          }
        );
        return ResponseBuilder.error<SubmitAsistantFeedbackResponse>(
          createRequiredError("user_id")
        );
      }

      this.logger.debug("Executing Submit Asistant Feedback", {
        user_id: payload.user_id,
        message_id: payload.message_id ?? null,
        rating: payload.rating ?? null,
        comment_length: payload.comment?.length ?? 0,
      });

      if (!payload.message_id) {
        this.logger.warn(
          "Submit Asistant Feedback failed: Missing message_id in payload",
          {
            user_id: payload.user_id,
          }
        );
        return ResponseBuilder.error<SubmitAsistantFeedbackResponse>(
          createRequiredError("message_id")
        );
      }

      if (!payload.rating) {
        this.logger.warn(
          "Submit Asistant Feedback failed: Missing rating in payload",
          {
            user_id: payload.user_id,
          }
        );
        return ResponseBuilder.error<SubmitAsistantFeedbackResponse>(
          createRequiredError("rating")
        );
      }

      if (payload.rating < 1 || payload.rating > 5) {
        this.logger.warn(
          "Submit Asistant Feedback failed: Invalid rating value",
          {
            user_id: payload.user_id,
            rating: payload.rating,
          }
        );
        return ResponseBuilder.error<SubmitAsistantFeedbackResponse>(
          createBadRequestError("Rating must be between 1 and 5", "rating")
        );
      }

      const message = await this.asistantMessageRepository.findById(
        payload.message_id
      );
      if (!message) {
        this.logger.warn("Submit Asistant Feedback failed: Message not found", {
          user_id: payload.user_id,
          message_id: payload.message_id,
        });
        return ResponseBuilder.error<SubmitAsistantFeedbackResponse>(
          createNotFoundError("AsistantMessage", "message_id")
        );
      }

      const feedback = await this.asistantFeedbackRepository.createEntity(
        AsistantFeedbackEntity.create({
          message_id: payload.message_id,
          user_id: payload.user_id,
          rating: payload.rating,
          comment: payload.comment ?? null,
        })
      );

      this.logger.debug("Asistant feedback created", {
        feedback_id: feedback.id,
        message_id: payload.message_id,
        user_id: payload.user_id,
        rating: payload.rating,
      });

      return ResponseBuilder.success<SubmitAsistantFeedbackResponse>(
        { feedback: feedback.toJSON() },
        "Feedback submitted successfully",
        201
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to submit Asistant feedback",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<SubmitAsistantFeedbackResponse>(
        createInternalError("Failed to submit feedback")
      );
    }
  }
}
