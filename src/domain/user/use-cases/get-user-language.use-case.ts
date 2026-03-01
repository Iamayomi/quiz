import { Injectable } from "@nestjs/common";
import {
  StructuredLogger,
  AVAILABLE_LANGUAGES,
  DEFAULT_LANGUAGE,
} from "@/common";
import { UserRepository } from "@/infrastructure";
import {
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

@Injectable()
export class GetUserLanguageUseCase {
  private readonly logger = new StructuredLogger(GetUserLanguageUseCase.name);

  constructor(private readonly userRepository: UserRepository) {}

  async execute(userId: string) {
    try {
      this.logger.info("Fetching user language", { userId });

      if (!userId) {
        this.logger.warn("Missing user_id for fetching user language", {
          user_id: userId,
        });
        return ResponseBuilder.error(createRequiredError("user_id"));
      }

      const user = await this.userRepository.findById(userId);
      if (!user) {
        this.logger.warn("User not found for fetching language", { userId });
        return ResponseBuilder.error(createNotFoundError("User", "user_id"));
      }

      const stored = user.language;
      const code = stored?.code ?? DEFAULT_LANGUAGE.code;
      const current =
        AVAILABLE_LANGUAGES.find(lang => lang.code === code) ||
        stored ||
        DEFAULT_LANGUAGE;

      return ResponseBuilder.success(
        {
          current_language: current,
          available_languages: AVAILABLE_LANGUAGES,
          default_language: DEFAULT_LANGUAGE,
        },
        "Language settings retrieved successfully",
        200
      );
    } catch (error) {
      this.logger.error(
        "Failed to fetch user language",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error(
        createInternalError("Failed to fetch user language")
      );
    }
  }
}
