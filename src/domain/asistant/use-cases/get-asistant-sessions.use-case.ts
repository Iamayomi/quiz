import { Injectable } from "@nestjs/common";
import {
  StructuredLogger,
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common";
import {
  AsistantMessageRepository,
  AsistantSessionRepository,
  UserRepository,
} from "@/infrastructure";
import {
  GetAsistantSessionsRequest,
  GetAsistantSessionsResponse,
} from "../interfaces";

@Injectable()
export class GetAsistantSessionsUseCase {
  private readonly logger = new StructuredLogger(
    GetAsistantSessionsUseCase.name
  );

  constructor(
    private readonly asistantSessionRepository: AsistantSessionRepository,
    private readonly asistantMessageRepository: AsistantMessageRepository,
    private readonly userRepository: UserRepository
  ) {}

  async execute(
    payload: GetAsistantSessionsRequest
  ): Promise<GetAsistantSessionsResponse> {
    try {
      this.logger.debug("Executing Get Asistant Sessions", {
        user_id: payload.user_id,
        page: payload.page ?? null,
        limit: payload.limit ?? null,
      });

      if (!payload?.user_id) {
        this.logger.warn(
          "Get Asistant Sessions failed: Missing user_id in payload",
          {
            user_id: payload.user_id,
          }
        );
        return ResponseBuilder.error<GetAsistantSessionsResponse>(
          createRequiredError("user_id")
        );
      }

      const user = await this.userRepository.findById(payload.user_id);
      if (!user) {
        this.logger.warn("Get Asistant Sessions failed: User not found", {
          user_id: payload.user_id,
        });
        return ResponseBuilder.error<GetAsistantSessionsResponse>(
          createNotFoundError("AsistantUser", "user_id")
        );
      }

      const result = await this.asistantSessionRepository.paginateByUserId(
        payload.user_id,
        {
          page: payload.page,
          limit: payload.limit,
        }
      );

      const sessions = await Promise.all(
        result.items.map(async session => {
          const lastMessage =
            await this.asistantMessageRepository.findLatestBySessionId(
              session.id!
            );
          return {
            ...session.toJSON(),
            last_message: lastMessage ? lastMessage.toJSON() : null,
          };
        })
      );

      this.logger.debug("Asistant sessions fetched", {
        user_id: payload.user_id,
        total: result.total,
        returned: sessions.length,
        page: result.page,
        limit: result.limit,
      });

      return ResponseBuilder.success<GetAsistantSessionsResponse>(
        {
          sessions,
          total_count: result.total,
          page: result.page,
          limit: result.limit,
          total_pages: result.totalPages,
          has_next_page: result.hasNext,
          has_previous_page: result.hasPrev,
        },
        "Asistant sessions fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch Asistant sessions",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<GetAsistantSessionsResponse>(
        createInternalError("Failed to fetch Asistant sessions")
      );
    }
  }
}
