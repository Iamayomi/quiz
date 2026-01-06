import { Injectable, Logger } from "@nestjs/common";
import { OtpType, OtpUtil, PasswordUtils } from "../../../common";
import { BadRequestException } from "@nestjs/common";
import { StoreOtpUseCase } from "@/domain/otp/use-cases";
import { RegisterDto } from "@/presentation/auth/dto";
import { Department, User, UserRepository } from "@/infrastructure";
import { AuthResponses } from "../responses/auth.response";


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
  ) { }

  async execute(payload: RegisterDto): Promise<{
    user: User;
    email_verification_required: boolean;
    verification_reference: string;
  }> {
    this.logger.log(`📝 Creating user: ${payload.email}`);

    const exists = await this.userRepository.findByEmail(payload.email);

    if (exists) throw new BadRequestException('Email already registered');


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
    });

    return AuthResponses.registerSuccess({
      user,
      verification_reference: verificationReference,
      // request: request,
    });
  }


  private async prepareRegistrationData(payload: RegisterDto) {
    const passwordHash = await this.passwordUtils.hashPassword(
      payload.password,
    );
    const verificationOtp = this.otpUtil.generate6DigitOtp();
    const verificationReference = this.otpUtil.generateOtpReference(
      payload.email,
      'EMAIL_VERIFICATION',
    );

    this.logger.log('Registration data prepared', {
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
