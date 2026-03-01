import { Injectable } from "@nestjs/common";
import { OtpType, StructuredLogger } from "@/common";
import { VerifyOtpDto } from "@/presentation/auth/dto";
import { OtpRepository, UserRepository } from "@/infrastructure";
import { JwtGenerationService, SessionService } from "@/infrastructure/auth";
import { VerifyOtpResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

/**
 *Verify OTP Use Case
 * Handles OTP verification for email verification, login, password reset, etc.
 */
@Injectable()
export class VerifyOtpUseCase {
  private readonly logger = new StructuredLogger(VerifyOtpUseCase.name);

  constructor(
    private otpRepository: OtpRepository,
    private userRepository: UserRepository,
    private readonly jwtGenerationService: JwtGenerationService,
    private readonly sessionService: SessionService
  ) {}

  async execute(payload: VerifyOtpDto): Promise<VerifyOtpResponse> {
    try {
      this.logger.info("OTP verification initiated", {
        otp_reference: payload.otp_reference,
      });

      if (!payload.otp_reference) {
        return ResponseBuilder.error<VerifyOtpResponse>(
          createRequiredError("otp_reference")
        );
      }

      if (!payload.otp_code) {
        return ResponseBuilder.error<VerifyOtpResponse>(
          createRequiredError("otp_code")
        );
      }

      const otpDoc = await this.otpRepository.findActiveByReference(
        payload.otp_reference
      );

      // Invalid Reference
      if (!otpDoc) {
        this.logger.warn("OTP verification failed - invalid reference", {
          otp_reference: payload.otp_reference,
        });
        return ResponseBuilder.error<VerifyOtpResponse>(
          createBadRequestError("Invalid reference", "otp_reference")
        );
      }

      // OTP Expired
      if (otpDoc.expiresAt < new Date()) {
        this.logger.warn("OTP verification failed - expired", {
          otp_reference: payload.otp_reference,
        });
        return ResponseBuilder.error<VerifyOtpResponse>(
          createBadRequestError("OTP expired", "otp_reference")
        );
      }

      // Too many attempts
      if (otpDoc.attempts + 1 >= otpDoc.maxAttempts) {
        await this.otpRepository.markAsFailed(otpDoc.id);
        this.logger.warn("OTP verification failed - too many attempts", {
          otp_reference: payload.otp_reference,
          user_id: otpDoc.userId,
          attempts: otpDoc.attempts + 1,
        });
        return ResponseBuilder.error<VerifyOtpResponse>(
          createBadRequestError(
            "OTP expired due to too many attempts",
            "otp_code"
          )
        );
      }

      // Incorrect OTP
      if (otpDoc.otp !== payload.otp_code) {
        await this.otpRepository.incrementAttempts(otpDoc.id);
        this.logger.warn("OTP verification failed - invalid OTP", {
          otp_reference: payload.otp_reference,
          user_id: otpDoc.userId,
          attempts: otpDoc.attempts + 1,
        });
        return ResponseBuilder.error<VerifyOtpResponse>(
          createBadRequestError("Incorrect OTP code", "otp_code")
        );
      }

      // Success - mark as verified
      await this.otpRepository.updateOtpStatus(otpDoc.id);
      await this.userRepository.activateUser(otpDoc.userId);

      this.logger.info("OTP verified successfully", {
        otp_reference: payload.otp_reference,
        user_id: otpDoc.userId,
        email: otpDoc.email,
      });

      const userDoc = await this.userRepository.findById(otpDoc.userId);

      if (!userDoc) {
        this.logger.warn("User not found during OTP verification", {
          otp_reference: payload.otp_reference,
        });
        return ResponseBuilder.error<VerifyOtpResponse>(
          createNotFoundError("User", "user_id")
        );
      }

      // Login OTP
      if (otpDoc.type === OtpType.LOGIN) {
        // Generate JWT tokens and create session for login OTP
        const tokens = await this.jwtGenerationService.generateTokens({
          id: userDoc.id!,
          email: userDoc.email,
          username: userDoc.username ?? undefined,
          fullName: userDoc.fullName,
          roles: userDoc.roles,
        });

        const session = await this.sessionService.createSession({
          user_id: userDoc.id!,
          // In OTP verify flow we don't have device/ip in DTO
          device_info: "",
          ip_address: "",
          refresh_token: tokens.refresh_token,
        });

        this.logger.info("OTP login verified - tokens/session issued", {
          user_id: userDoc.id,
          otp_reference: payload.otp_reference,
          session_id: session.session_id,
        });

        return ResponseBuilder.success<VerifyOtpResponse>(
          {
            verified: true,
            verified_at: new Date(),
            user: userDoc.toJSON(),
            tokens: {
              access_token: tokens.access_token,
              refresh_token: tokens.refresh_token,
              expires_at: new Date(
                Date.now() + tokens.expires_in * 1000
              ).toISOString(),
              token_type: tokens.token_type,
            },
            session: {
              session_id: session.session_id,
              user_id: session.user_id,
              device_info: session.device_info,
              ip_address: session.ip_address,
              created_at: session.created_at,
              expires_at: session.expires_at,
              is_active: session.is_active,
            },
          },
          "OTP verified successfully",
          200
        ) as any;
      }

      // Email Verification OTP
      if (otpDoc.type === OtpType.EMAIL_VERIFICATION) {
        if (userDoc.isEmailVerified) {
          this.logger.warn("Attempted verification of already verified user", {
            user_id: userDoc.id,
            email: userDoc.email,
            otp_reference: payload.otp_reference,
          });
          return ResponseBuilder.error<VerifyOtpResponse>(
            createBadRequestError("User email already verified", "email")
          );
        }

        await this.userRepository.verifyEmail(userDoc.id!);

        this.logger.info("OTP email verification verified", {
          user_id: userDoc.id,
          email: userDoc.email,
          otp_reference: payload.otp_reference,
        });

        return ResponseBuilder.success<VerifyOtpResponse>(
          {
            verified: true,
            verified_at: new Date(),
            user: userDoc.toJSON(),
          },
          "OTP verified successfully",
          200
        ) as any;
      }

      if (otpDoc.type === OtpType.PASSWORD_RESET) {
        this.logger.info("Password reset OTP verified", {
          user_id: userDoc.id,
          email: userDoc.email,
          otp_reference: payload.otp_reference,
        });

        return ResponseBuilder.success<VerifyOtpResponse>(
          {
            verified: true,
            verified_at: new Date(),
            user: userDoc.toJSON(),
            reset_password_reference: payload.otp_reference,
          },
          "OTP verified successfully",
          200
        ) as any;
      }

      return ResponseBuilder.success<VerifyOtpResponse>(
        {
          verified: true,
          verified_at: new Date(),
          user: userDoc.toJSON(),
        },
        "OTP verified successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to verify OTP",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<VerifyOtpResponse>(
        createInternalError("Failed to verify OTP")
      );
    }
  }
}
