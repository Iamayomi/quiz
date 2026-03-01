import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import { ExamSessionRepository, UserAnswerRepository } from "@/infrastructure";
import { SQL, and, eq, inArray } from "drizzle-orm";
import { userAnswersTable } from "@/infrastructure/database/schema";
import { GetUserAnswersDto } from "@/presentation/user-answers/dtos";
import { UserAnswerListResponse } from "../interfaces";
import {
  createInternalError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * GetUserAnswersUseCase
 * @description Use case for fetching user answers with optional filtering and pagination.
 */
@Injectable()
export class GetUserAnswersUseCase {
  private readonly logger = new StructuredLogger(GetUserAnswersUseCase.name);

  constructor(
    private readonly userAnswerRepository: UserAnswerRepository,
    private readonly examSessionRepository: ExamSessionRepository
  ) {}

  async execute(
    payload: GetUserAnswersDto & { user_id?: string }
  ): Promise<UserAnswerListResponse> {
    try {
      this.logger.info("Fetching user answers", {
        userId: payload.user_id,
        sessionId: payload.session_id,
        questionId: payload.question_id,
        page: payload.page,
        limit: payload.limit,
      });

      const conditions: SQL[] = [];

      if (payload.session_id) {
        conditions.push(eq(userAnswersTable.sessionId, payload.session_id));
      }

      if (payload.question_id) {
        conditions.push(eq(userAnswersTable.questionId, payload.question_id));
      }

      if (payload.user_id) {
        if (payload.session_id) {
          const session = await this.examSessionRepository.findById(
            payload.session_id
          );
          if (!session || session.userId !== payload.user_id) {
            return ResponseBuilder.success<UserAnswerListResponse>(
              {
                answers: [],
                total_count: 0,
                page: payload.page || 1,
                limit: payload.limit || 10,
                total_pages: 0,
                has_next_page: false,
                has_previous_page: false,
                request: payload,
              },
              "User answers fetched successfully",
              200
            ) as any;
          }
        } else {
          const sessions = await this.examSessionRepository.findByUserId(
            payload.user_id
          );
          const sessionIds = sessions.map(session => session.id);
          if (sessionIds.length === 0) {
            return ResponseBuilder.success<UserAnswerListResponse>(
              {
                answers: [],
                total_count: 0,
                page: payload.page || 1,
                limit: payload.limit || 10,
                total_pages: 0,
                has_next_page: false,
                has_previous_page: false,
                request: payload,
              },
              "User answers fetched successfully",
              200
            ) as any;
          }
          conditions.push(inArray(userAnswersTable.sessionId, sessionIds));
        }
      }

      const whereClause =
        conditions.length > 0 ? and(...conditions) : undefined;

      const page = payload.page || 1;
      const limit = payload.limit || 10;
      const offset = (page - 1) * limit;

      const total = await this.userAnswerRepository.count(whereClause);
      const items = await this.userAnswerRepository.findManyEntities(whereClause, {
        limit,
        offset,
        orderBy: [{ column: "answeredAt", direction: "desc" }],
      });

      const totalPages = Math.ceil(total / limit) || 1;

      return ResponseBuilder.success<UserAnswerListResponse>(
        {
          answers: items.map(item => item.toJSON()),
          total_count: total,
          page,
          limit,
          total_pages: totalPages,
          has_next_page: page < totalPages,
          has_previous_page: page > 1,
          request: payload,
        },
        "User answers fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch user answers",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<UserAnswerListResponse>(
        createInternalError("Failed to fetch user answers")
      );
    }
  }
}
