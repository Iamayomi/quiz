import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "../../../common/logging/structured-logger";
import { UserRepository } from "@/infrastructure";
import { AdminGetUserDto } from "@/presentation/admin/dto";
import { AdminGetUserResponse } from "../interfaces";
import {
  ResponseBuilder,
  createInternalError,
  createNotFoundError,
} from "@/common";
/**
 * Admin Get User Use Case
 * Handles retrieving user profile information
 */
@Injectable()
export class AdminGetUserUseCase {
  private readonly logger = new StructuredLogger(AdminGetUserUseCase.name);

  constructor(private userRepository: UserRepository) {}

  async execute(payload: AdminGetUserDto): Promise<AdminGetUserResponse> {
    try {
      this.logger.info("Processing get user request", {
        userId: payload.user_id,
      });
      // Find user by ID
      const user = await this.userRepository.findById(payload.user_id);

      if (!user) {
        this.logger.warn("Admin get user attempted for non-existent user", {
          userId: payload.user_id,
        });
        return ResponseBuilder.error<AdminGetUserResponse>(
          createNotFoundError("User", "user_id")
        );
      }

      this.logger.info("User profile retrieved successfully", {
        userId: user.id,
      });
      return ResponseBuilder.success<AdminGetUserResponse>(
        {
          user: user,
        },
        "User profile retrieved successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Error processing get user request",
        error instanceof Error ? error : new Error(String(error))
      );

      return ResponseBuilder.error<AdminGetUserResponse>(
        createInternalError("Failed to retrieve user profile")
      );
    }
  }
}
