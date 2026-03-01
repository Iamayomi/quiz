import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "../../../common/logging/structured-logger";
import { PasswordUtils } from "../../../common/utils";
import { UserRepository } from "@/infrastructure";
import { ChangePasswordDto } from "@/presentation/auth/dto";
import { ChangePasswordResponse } from "../interfaces";
import { UserStatus } from "@/common";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Change Password Use Case
 * Handles password change for authenticated users
 */
@Injectable()
export class ChangePasswordUseCase {
  private readonly logger = new StructuredLogger(ChangePasswordUseCase.name);

  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordUtils: PasswordUtils
  ) {}

  async execute(payload: ChangePasswordDto): Promise<ChangePasswordResponse> {
    try {
      this.logger.info("Processing change password payload", {
        userId: payload.user_id,
      });

      if (!payload.user_id) {
        this.logger.warn("Change password failed: Missing user_id in payload", {
          user_id: payload.user_id,
        });
        return ResponseBuilder.error<ChangePasswordResponse>(
          createRequiredError("user_id")
        );
      }

      if (!payload.current_password) {
        this.logger.warn(
          "Change password failed: Missing current_password in payload",
          {
            user_id: payload.user_id,
          }
        );
        return ResponseBuilder.error<ChangePasswordResponse>(
          createRequiredError("current_password")
        );
      }

      if (!payload.new_password) {
        this.logger.warn(
          "Change password failed: Missing new_password in payload",
          {
            user_id: payload.user_id,
          }
        );
        return ResponseBuilder.error<ChangePasswordResponse>(
          createRequiredError("new_password")
        );
      }

      // Find user by ID
      const user = await this.userRepository.findById(payload.user_id);
      if (!user) {
        this.logger.warn("Change password attempted for non-existent user", {
          userId: payload.user_id,
        });
        return ResponseBuilder.error<ChangePasswordResponse>(
          createNotFoundError("User", "user_id")
        );
      }

      // Verify current password
      const currentPasswordCheck = await this.passwordUtils.comparePassword(
        payload.current_password,
        user.passwordHash!
      );
      if (!currentPasswordCheck.isValid) {
        this.logger.warn("Invalid current password provided", {
          userId: user.id!,
        });
        return ResponseBuilder.error<ChangePasswordResponse>(
          createBadRequestError("Current password is incorrect", "password")
        );
      }

      // Check if new password is same as current
      const newPasswordCheck = await this.passwordUtils.comparePassword(
        payload.new_password,
        user.passwordHash!
      );
      if (newPasswordCheck.isValid) {
        this.logger.warn("New password is same as current password", {
          userId: user.id!,
        });
        return ResponseBuilder.error<ChangePasswordResponse>(
          createBadRequestError(
            "New password cannot be the same as current password",
            "new_password"
          )
        );
      }

      // Validate new password strength
      if (!this.passwordUtils.isStrong(payload.new_password)) {
        this.logger.warn("Weak new password provided", {
          userId: user.id!,
        });
        return ResponseBuilder.error<ChangePasswordResponse>(
          createBadRequestError(
            "Password does not meet security requirements",
            "new_password"
          )
        );
      }

      // Hash new password
      const hashedNewPassword = await this.passwordUtils.hashPassword(
        payload.new_password
      );

      // Update user password
      await this.userRepository.updatePassword(
        user.id!,
        hashedNewPassword.hash
      );

      if (
        user.status === UserStatus.INVITED ||
        user.status === UserStatus.PASSWORD_SET
      ) {
        await this.userRepository.activateUser(user.id!);
      }

      this.logger.info("Password changed successfully", {
        userId: user.id!,
      });

      return ResponseBuilder.success<ChangePasswordResponse>(
        {
          success: true,
          updated_at: new Date(),
        },
        "Password changed successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to change password",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ChangePasswordResponse>(
        createInternalError("Failed to change password")
      );
    }
  }
}
