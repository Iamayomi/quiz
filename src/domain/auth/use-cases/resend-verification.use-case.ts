import { Inject, Injectable } from '@nestjs/common';
import { OtpType } from '../../../common/enums/otp.enum';
import { UserStatus } from '../../../common/enums/user-status.enum';
import { StructuredLogger } from '../../../common/logging/structured-logger';
import { OtpUtil } from '../../../common/utils/otp.util';
import { StoreOtpUseCase } from '../../otp/use-cases/store-otp.use-case';
import { UserRepository } from '@/infrastructure';
import { ResendVerificationDto } from '@/presentation/auth/dto';


/**
 * Resend Verification Use Case
 * Handles resending verification OTP to user's email or phone
 */
@Injectable()
export class ResendVerificationUseCase {
  private readonly logger = new StructuredLogger(
    ResendVerificationUseCase.name,
  );

  constructor(
    private readonly userRepository: UserRepository,
    private readonly storeOtpUseCase: StoreOtpUseCase,
    private readonly otpUtil: OtpUtil,
  ) { }

  async execute(
    request: ResendVerificationDto,
    correlationId?: string,
  ): Promise<any> {

    const identifier = request.identifier;
    this.logger.info('Processing resend verification request', {
      identifier: identifier,
    });

    // Find user by identifier (email)
    const user = await this.userRepository.findByEmail(identifier);

    if (!user) {
      this.logger.warn(
        'Resend verification attempted for non-existent identifier',
        {
          identifier: identifier,
        },
      );

      // For security, return generic success response - don't reveal user existence
      return {
        verification_reference: 'non-existent-user',
        verification_sent_at: new Date(),
      };
    }

    // Check if user is already verified
    if (user.isEmailVerified) {
      this.logger.warn(
        'Resend verification attempted for already verified user',
        {
          userId: user.id,
          identifier: identifier,
        },
      );

      // For security, return generic success response - don't reveal user is already verified
      return {
        verification_reference: 'already-verified-user',
        verification_sent_at: new Date(),
      };
    }

    // Enforce pending verification lifecycle state for consistency
    if (user.status !== UserStatus.PENDING_VERIFICATION) {
      this.logger.warn(
        'Resend verification attempted but user not pending verification',
        {
          userId: user.id,
          identifier: identifier,
          current_status: user.status,
        },
      );

      // For security, return generic success response - don't reveal user status
      return {
        verification_reference: 'invalid-status-user',
        verification_sent_at: new Date(),
      };
    }

    // Generate new verification OTP and reference
    const verificationOtp = this.otpUtil.generate6DigitOtp();
    const verificationReference = this.otpUtil.generateOtpReference(
      identifier,
      'EMAIL_VERIFICATION',
    );

    // Store OTP for verification
    await this.storeOtpUseCase.execute({
      reference: verificationReference,
      otp: verificationOtp,
      userId: user.id!,
      email: user.email,
      type: OtpType.EMAIL_VERIFICATION,
      expiryMinutes: 10, // Standard expiry for email verification
    });

    this.logger.info('New verification OTP generated and stored', {
      userId: user.id,
      identifier: identifier,
      verification_reference: verificationReference,
    });


    this.logger.info('Verification resent successfully', {
      userId: user.id,
      identifier: identifier,
      verification_reference: verificationReference,
    });

    return {
      verification_reference: verificationReference,
      verification_sent_at: new Date(),
    };
  }
}
