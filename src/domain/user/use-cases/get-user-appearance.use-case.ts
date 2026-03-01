import { Injectable } from "@nestjs/common";
import {
  StructuredLogger,
  DEFAULT_APPEARANCE,
  APPEARANCE_THEMES,
  APPEARANCE_FONT_SIZES,
  APPEARANCE_COLOR_SCHEMES,
} from "@/common";
import { UserRepository } from "@/infrastructure";
import {
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

@Injectable()
export class GetUserAppearanceUseCase {
  private readonly logger = new StructuredLogger(GetUserAppearanceUseCase.name);

  constructor(private readonly userRepository: UserRepository) {}

  async execute(userId: string) {
    try {
      this.logger.info("Fetching user appearance", { userId });

      if (!userId) {
        this.logger.warn("Missing user_id for fetching user appearance", {
          user_id: userId,
        });
        return ResponseBuilder.error(createRequiredError("user_id"));
      }

      const user = await this.userRepository.findById(userId);
      if (!user) {
        this.logger.warn("User not found for fetching appearance", { userId });
        return ResponseBuilder.error(createNotFoundError("User", "user_id"));
      }

      return ResponseBuilder.success(
        {
          current_appearance: user.appearance ?? DEFAULT_APPEARANCE,
          default_appearance: DEFAULT_APPEARANCE,
          available_themes: APPEARANCE_THEMES,
          available_font_sizes: APPEARANCE_FONT_SIZES,
          available_color_schemes: APPEARANCE_COLOR_SCHEMES,
        },
        "Appearance settings retrieved successfully",
        200
      );
    } catch (error) {
      this.logger.error(
        "Failed to fetch user appearance",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error(
        createInternalError("Failed to fetch user appearance")
      );
    }
  }
}
