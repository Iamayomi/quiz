import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "../../../common/logging/structured-logger";
import { StoreOtpUseCase } from "../../otp/use-cases/store-otp.use-case";
import { OtpUtil } from "../../../common/utils/otp.util";
import { ForgotPasswordDto } from "@/presentation/auth/dto";
import { NotificationService, UserRepository } from "@/infrastructure";
import { ForgotPasswordResponse } from "../interfaces";
import { OtpType } from "@/common";
import {
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Forgot Password Use Case
 * Handles password reset request by generating reset token and sending email
 */
@Injectable()
export class ForgotPasswordUseCase {
  private readonly logger = new StructuredLogger(ForgotPasswordUseCase.name);

  constructor(
    private readonly userRepository: UserRepository,
    private readonly storeOtpUseCase: StoreOtpUseCase,
    private readonly otpUtil: OtpUtil,
    private readonly notificationService: NotificationService
  ) { }

  async execute(payload: ForgotPasswordDto): Promise<ForgotPasswordResponse> {
    try {
      const identifier = payload.identifier;
      this.logger.info("Processing forgot password payload", {
        identifier: identifier,
      });

      if (!identifier) {
        this.logger.warn(
          "Forgot password failed: Missing identifier in payload",
          {
            identifier: identifier,
          }
        );
        return ResponseBuilder.error<ForgotPasswordResponse>(
          createRequiredError("identifier")
        );
      }

      // Find user by identifier (email)
      const user = await this.userRepository.findByEmail(identifier);

      if (!user) {
        this.logger.warn("Forgot password for non-existent identifier", {
          identifier,
        });
        return ResponseBuilder.error<ForgotPasswordResponse>(
          createNotFoundError("User", "identifier")
        );
      }

      // Generate reset token using OTP system
      const resetToken = this.otpUtil.generate6DigitOtp();
      const resetReference = this.otpUtil.generateOtpReference(
        identifier,
        "PASSWORD_RESET"
      );

      const resetExpiryMinutes = 15;

      // Store reset token using OTP system (15 minute expiry)
      await this.storeOtpUseCase.execute({
        reference: resetReference,
        otp: resetToken,
        userId: user.id!,
        email: user.email,
        type: OtpType.PASSWORD_RESET,
        expiryMinutes: resetExpiryMinutes,
      });

      await this.notificationService.dispatchEvent({
        eventKey: "auth.password_reset",
        userId: user.id!,
        variables: {
          otp_code: resetToken,
          otp_reference: resetReference,
          expiry_minutes: resetExpiryMinutes,
        },
        metadata: {
          otp_reference: resetReference,
          otp_type: OtpType.PASSWORD_RESET,
        },
      });

      this.logger.info("Forgot password processed successfully", {
        userId: user.id!,
        resetReference,
      });

      return ResponseBuilder.success<ForgotPasswordResponse>(
        {
          reset_reference: resetReference,
          reset_token_sent_at: new Date(),
        },
        "Password reset initiated",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to process forgot password",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ForgotPasswordResponse>(
        createInternalError("Failed to process forgot password")
      );
    }
  }
}
