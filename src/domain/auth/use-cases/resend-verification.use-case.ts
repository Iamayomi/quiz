import { Injectable } from "@nestjs/common";
import { OtpType, UserStatus } from "@/common";
import { StructuredLogger } from "../../../common/logging/structured-logger";
import { OtpUtil } from "../../../common/utils/otp.util";
import { StoreOtpUseCase } from "../../otp/use-cases/store-otp.use-case";
import { NotificationService, UserRepository } from "@/infrastructure";
import { ResendVerificationDto } from "@/presentation/auth/dto";
import { ResendVerificationResponse } from "../interfaces";
import {
  createInternalError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Resend Verification Use Case
 * Handles resending verification OTP to user's email or phone
 */
@Injectable()
export class ResendVerificationUseCase {
  private readonly logger = new StructuredLogger(
    ResendVerificationUseCase.name
  );

  constructor(
    private readonly userRepository: UserRepository,
    private readonly storeOtpUseCase: StoreOtpUseCase,
    private readonly otpUtil: OtpUtil,
    private readonly notificationService: NotificationService
  ) { }

  async execute(
    request: ResendVerificationDto
  ): Promise<ResendVerificationResponse> {
    try {
      const identifier = request.identifier;
      this.logger.info("Processing resend verification request", {
        identifier: identifier,
      });

      if (!identifier) {
        return ResponseBuilder.error<ResendVerificationResponse>(
          createRequiredError("identifier")
        );
      }

      // Find user by identifier (email)
      const user = await this.userRepository.findByEmail(identifier);

      if (!user) {
        this.logger.warn(
          "Resend verification attempted for non-existent identifier",
          {
            identifier: identifier,
          }
        );

        // For security, return generic success response - don't reveal user existence
        return ResponseBuilder.success<ResendVerificationResponse>(
          {
            verification_reference: "non-existent-user",
            verification_sent_at: new Date(),
          },
          "Verification resent",
          200
        ) as any;
      }

      // Check if user is already verified
      if (user.isEmailVerified) {
        this.logger.warn(
          "Resend verification attempted for already verified user",
          {
            userId: user.id,
            identifier: identifier,
          }
        );

        // For security, return generic success response - don't reveal user is already verified
        return ResponseBuilder.success<ResendVerificationResponse>(
          {
            verification_reference: "already-verified-user",
            verification_sent_at: new Date(),
          },
          "Verification resent",
          200
        ) as any;
      }

      // Enforce pending verification lifecycle state for consistency
      if (user.status !== UserStatus.PENDING_VERIFICATION) {
        this.logger.warn(
          "Resend verification attempted but user not pending verification",
          {
            userId: user.id,
            identifier: identifier,
            current_status: user.status,
          }
        );

        // For security, return generic success response - don't reveal user status
        return ResponseBuilder.success<ResendVerificationResponse>(
          {
            verification_reference: "invalid-status-user",
            verification_sent_at: new Date(),
          },
          "Verification resent",
          200
        ) as any;
      }

      // Generate new verification OTP and reference
      const verificationOtp = this.otpUtil.generate6DigitOtp();
      const verificationReference = this.otpUtil.generateOtpReference(
        identifier,
        "EMAIL_VERIFICATION"
      );

      const verificationExpiryMinutes = 10;

      // Store OTP for verification
      await this.storeOtpUseCase.execute({
        reference: verificationReference,
        otp: verificationOtp,
        userId: user.id!,
        email: user.email,
        type: OtpType.EMAIL_VERIFICATION,
        expiryMinutes: verificationExpiryMinutes, // Standard expiry for email verification
      });

      await this.notificationService.dispatchEvent({
        eventKey: "auth.email_verification",
        userId: user.id!,
        variables: {
          otp_code: verificationOtp,
          otp_reference: verificationReference,
          expiry_minutes: verificationExpiryMinutes,
        },
        metadata: {
          otp_reference: verificationReference,
          otp_type: OtpType.EMAIL_VERIFICATION,
        },
      });

      this.logger.info("New verification OTP generated and stored", {
        userId: user.id,
        identifier: identifier,
        verification_reference: verificationReference,
      });

      this.logger.info("Verification resent successfully", {
        userId: user.id,
        identifier: identifier,
        verification_reference: verificationReference,
      });

      return ResponseBuilder.success<ResendVerificationResponse>(
        {
          verification_reference: verificationReference,
          verification_sent_at: new Date(),
        },
        "Verification resent",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to resend verification",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<ResendVerificationResponse>(
        createInternalError("Failed to resend verification")
      );
    }
  }
}
