import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "../../../common/logging/structured-logger";
import { PasswordUtils } from "../../../common/utils";
import { OtpRepository, UserRepository } from "@/infrastructure";
import { OtpStatus, OtpType } from "@/common";
import { ResetPasswordDto } from "@/presentation/auth/dto";
import { ResetPasswordResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Reset Password Use Case
 * Handles password reset using reset token
 */
@Injectable()
export class ResetPasswordUseCase {
  private readonly logger = new StructuredLogger(ResetPasswordUseCase.name);

  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordUtils: PasswordUtils,
    private readonly otpRepository: OtpRepository
  ) {}

  async execute(payload: ResetPasswordDto): Promise<ResetPasswordResponse> {
    try {
      if (!payload.reset_reference) {
        return ResponseBuilder.error<ResetPasswordResponse>(
          createRequiredError("reset_reference")
        );
      }

      if (!payload.new_password) {
        return ResponseBuilder.error<ResetPasswordResponse>(
          createRequiredError("new_password")
        );
      }

      this.logger.info("Processing reset password payload", {
        resetReference: payload.reset_reference.substring(0, 8) + "...",
      });

      // 1) Load OTP document and validate its status
      const resetReference = payload.reset_reference;
      const otpDoc =
        await this.otpRepository.findActiveByReference(resetReference);

      if (!otpDoc) {
        this.logger.warn("Reset password attempted with invalid reference", {
          resetReference,
        });
        return ResponseBuilder.error<ResetPasswordResponse>(
          createBadRequestError("Reset reference not found", "reset_reference")
        );
      }

      if (otpDoc.type !== OtpType.PASSWORD_RESET) {
        this.logger.warn("Reset password attempted with non-password OTP", {
          resetReference,
          type: otpDoc.type,
        });
        return ResponseBuilder.error<ResetPasswordResponse>(
          createBadRequestError(
            "Reset reference invalid for password reset",
            "reset_reference"
          )
        );
      }

      if (new Date() > otpDoc.expiresAt) {
        await this.otpRepository.updateOtpStatus(otpDoc.id!);
        this.logger.warn("Reset password reference expired", {
          resetReference,
          user_id: otpDoc.userId,
        });
        return ResponseBuilder.error<ResetPasswordResponse>(
          createBadRequestError(
            "Reset reference has expired",
            "reset_reference"
          )
        );
      }

      if (otpDoc.status !== OtpStatus.VERIFIED) {
        const status = otpDoc.status;
        this.logger.warn("Reset password reference not verified yet", {
          resetReference,
          status,
          user_id: otpDoc.userId,
        });

        if (status === OtpStatus.PENDING) {
          return ResponseBuilder.error<ResetPasswordResponse>(
            createBadRequestError("OTP must be verified before reset", "otp")
          );
        }

        if (status === OtpStatus.FAILED) {
          return ResponseBuilder.error<ResetPasswordResponse>(
            createBadRequestError("OTP verification failed", "otp")
          );
        }

        // fallthrough for any other unexpected status
        return ResponseBuilder.error<ResetPasswordResponse>(
          createBadRequestError("Reset reference is not valid", "otp")
        );
      }

      // 2) Load the user using OTP document details
      const user = await this.userRepository.findById(otpDoc.userId);
      if (!user) {
        this.logger.warn("Reset password attempted for non-existent user", {
          user_id: otpDoc.userId,
        });
        return ResponseBuilder.error<ResetPasswordResponse>(
          createNotFoundError("User", "user_id")
        );
      }

      // 3) Validate password strength
      if (!this.passwordUtils.isStrong(payload.new_password)) {
        this.logger.warn("Weak password provided for reset", {
          userId: user.id!,
        });
        return ResponseBuilder.error<ResetPasswordResponse>(
          createBadRequestError(
            "Password does not meet security requirements",
            "new_password"
          )
        );
      }

      // 4) Hash and update password
      const hashedPassword = await this.passwordUtils.hash(payload.new_password);
      await this.userRepository.updatePassword(user.id!, hashedPassword);

      // 5) Expire reset reference to prevent reuse
      await this.otpRepository.updateOtpStatus(otpDoc.id!);

      return ResponseBuilder.success<ResetPasswordResponse>(
        {
          reset_at: new Date(),
        },
        "Password reset successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to reset password",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ResetPasswordResponse>(
        createInternalError("Failed to reset password")
      );
    }
  }

  // No longer needed: verification returns user_id and email
}
