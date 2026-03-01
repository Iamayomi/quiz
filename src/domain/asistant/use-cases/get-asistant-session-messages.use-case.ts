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
  GetAsistantSessionMessagesRequest,
  GetAsistantSessionMessagesResponse,
} from "../interfaces";

@Injectable()
export class GetAsistantSessionMessagesUseCase {
  private readonly logger = new StructuredLogger(
    GetAsistantSessionMessagesUseCase.name
  );

  constructor(
    private readonly asistantSessionRepository: AsistantSessionRepository,
    private readonly asistantMessageRepository: AsistantMessageRepository,
    private readonly userRepository: UserRepository
  ) {}

  async execute(
    payload: GetAsistantSessionMessagesRequest
  ): Promise<GetAsistantSessionMessagesResponse> {
    this.logger.debug("Executing Get Asistant Session Messages with payload", {
      payload,
    });

    try {
      if (!payload?.user_id) {
        this.logger.warn("Get Asistant Session Messages failed:", {
          payload: payload.user_id,
        });
        return ResponseBuilder.error<GetAsistantSessionMessagesResponse>(
          createRequiredError("user_id")
        );
      }

      if (!payload.session_id) {
        this.logger.warn("Get Asistant Session Messages failed:", {
          payload: payload.session_id,
        });
        return ResponseBuilder.error<GetAsistantSessionMessagesResponse>(
          createRequiredError("session_id")
        );
      }

      const user = await this.userRepository.findById(payload.user_id);
      if (!user) {
        this.logger.warn(
          "Get Asistant Session Messages failed: User not found",
          {
            user_id: payload.user_id,
          }
        );
        return ResponseBuilder.error<GetAsistantSessionMessagesResponse>(
          createNotFoundError("User", "user_id")
        );
      }

      const session = await this.asistantSessionRepository.findById(
        payload.session_id
      );
      if (!session || session.userId !== payload.user_id) {
        this.logger.warn(
          "Get Asistant Session Messages failed: Session not found or does not belong to user",
          {
            session_id: payload.session_id,
            user_id: payload.user_id,
          }
        );
        return ResponseBuilder.error<GetAsistantSessionMessagesResponse>(
          createNotFoundError("AsistantSession", "session_id")
        );
      }
      const page = payload.page > 0 ? payload.page : 1;
      const limit = payload.limit > 0 ? payload.limit : 20;

      const result = await this.asistantMessageRepository.paginateBySessionId(
        payload.session_id,
        {
          page: page,
          limit: limit,
        }
      );
      this.logger.debug("Fetched Asistant session messages from repository", {
        messages: result.items,
        total: result.total,
        page: result.page,
        limit: result.limit,
      });
      return ResponseBuilder.success<GetAsistantSessionMessagesResponse>(
        {
          session: session.toJSON(),
          messages: result.items.map(item => item.toJSON()),
          total_count: result.total,
          page: result.page,
          limit: result.limit,
          total_pages: result.totalPages,
          has_next_page: result.hasNext,
          has_previous_page: result.hasPrev,
        },
        "Asistant session messages fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch Asistant session messages",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<GetAsistantSessionMessagesResponse>(
        createInternalError("Failed to fetch Asistant session messages")
      );
    }
  }
}
