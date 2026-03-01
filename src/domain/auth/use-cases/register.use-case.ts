import { Injectable, Logger } from "@nestjs/common";
import { OtpType, OtpUtil, PasswordUtils } from "../../../common";
import { StoreOtpUseCase } from "@/domain/otp/use-cases";
import { RegisterDto } from "@/presentation/auth/dto";
import { NotificationService, UserRepository } from "@/infrastructure";
import { RegisterResponse } from "../interfaces";
import {
  createAlreadyExistsError,
  createInternalError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Register Use Case
 * Handles user registration with email and password
 */
@Injectable()
export class RegisterUseCase {
  private readonly logger = new Logger(RegisterUseCase.name);

  constructor(
    private userRepository: UserRepository,
    private readonly storeOtpUseCase: StoreOtpUseCase,
    private readonly passwordUtils: PasswordUtils,
    private readonly otpUtil: OtpUtil,
    private readonly notificationService: NotificationService
  ) {}

  async execute(payload: RegisterDto): Promise<RegisterResponse> {
    try {
      this.logger.log(`📝 Creating user: ${payload.email}`);

      const exists = await this.userRepository.findByEmail(payload.email);

      if (exists) {
        return ResponseBuilder.error<RegisterResponse>(
          createAlreadyExistsError("User", "email")
        );
      }

      const verificationExpiryMinutes = 10;
      const { passwordHash, verificationReference, verificationOtp } =
        await this.prepareRegistrationData(payload);

      const user = await this.userRepository.createUser({
        email: payload.email,
        fullName: payload.fullName,
        passwordHash: passwordHash.hash,
        // username: payload.username,
        // phone: payload.phone,
        yearOfExams: payload.yearOfExams,
        department: payload.department,
      });

      // Store OTP for verification
      await this.storeOtpUseCase.execute({
        reference: verificationReference,
        otp: verificationOtp,
        userId: user.id!,
        email: user.email,
        type: OtpType.EMAIL_VERIFICATION,
        expiryMinutes: verificationExpiryMinutes,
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

      return ResponseBuilder.success<RegisterResponse>(
        {
          user: user.toJSON(),
          email_verification_required: true,
          verification_reference: verificationReference,
        },
        "Registration successful",
        201
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to register user",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<RegisterResponse>(
        createInternalError("Registration failed")
      );
    }
  }

  private async prepareRegistrationData(payload: RegisterDto) {
    const passwordHash = await this.passwordUtils.hashPassword(
      payload.password
    );
    const verificationOtp = this.otpUtil.generate6DigitOtp();
    const verificationReference = this.otpUtil.generateOtpReference(
      payload.email,
      "EMAIL_VERIFICATION"
    );

    this.logger.log("Registration data prepared", {
      email: payload.email,
      verification_reference: verificationReference,
      otp_generated: true,
    });

    return {
      passwordHash,
      verificationReference,
      verificationOtp,
      payload,
    };
  }
}
