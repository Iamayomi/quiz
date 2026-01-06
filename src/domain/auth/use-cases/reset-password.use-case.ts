import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { StructuredLogger } from '../../../common/logging/structured-logger';
import { PasswordUtils } from '../../../common/utils';
import { OtpRepository, UserRepository } from '@/infrastructure';
import { OtpStatus, OtpType } from '@/common/enums/otp.enum';
import { ResetPasswordDto } from '@/presentation/auth/dto';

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
    private readonly otpRepository: OtpRepository,
  ) { }

  async execute(
    payload: ResetPasswordDto,
  ): Promise<any> {
    this.logger.info('Processing reset password payload', {
      resetReference: payload.reset_reference.substring(0, 8) + '...',
    });

    // 1) Load OTP document and validate its status
    const resetReference = payload.reset_reference;
    const otpDoc = await this.otpRepository.findActiveByReference(resetReference);

    if (!otpDoc) {
      this.logger.warn('Reset password attempted with invalid reference', {
        resetReference,
      });
      throw new BadRequestException('Reset reference not found');
    }

    if (otpDoc.type !== OtpType.PASSWORD_RESET) {
      this.logger.warn('Reset password attempted with non-password OTP', {
        resetReference,
        type: otpDoc.type,
      });
      throw new BadRequestException('Reset reference invalid for password reset');
    }

    if (new Date() > otpDoc.expiresAt) {
      await this.otpRepository.updateOtpStatus(
        otpDoc.id!
      );
      this.logger.warn('Reset password reference expired', {
        resetReference,
        user_id: otpDoc.userId,
      });
      throw new BadRequestException('Reset reference has expired');
    }

    if (otpDoc.status !== OtpStatus.VERIFIED) {
      const status = otpDoc.status;
      this.logger.warn('Reset password reference not verified yet', {
        resetReference,
        status,
        user_id: otpDoc.userId,
      });

      if (status === OtpStatus.PENDING) {
        throw new BadRequestException('OTP must be verified before reset');
      }

      if (status === OtpStatus.FAILED) {
        throw new BadRequestException('OTP verification failed');
      }

      // fallthrough for any other unexpected status
      throw new BadRequestException('Reset reference is not valid');
    }

    // 2) Load the user using OTP document details
    const user = await this.userRepository.findById(otpDoc.userId);
    if (!user) {
      this.logger.warn('Reset password attempted for non-existent user', {
        user_id: otpDoc.userId,
      });
      throw new BadRequestException('User not found');
    }

    // 3) Validate password strength
    if (!this.passwordUtils.isStrong(payload.new_password)) {
      this.logger.warn('Weak password provided for reset', {
        userId: user.id!,
      });
      throw new BadRequestException('Password does not meet security requirements');
    }

    // 4) Hash and update password
    const hashedPassword = await this.passwordUtils.hash(payload.new_password);
    await this.userRepository.updatePassword(user.id!, hashedPassword);


    // 5) Expire reset reference to prevent reuse
    await this.otpRepository.updateOtpStatus(otpDoc.id!);

    return {
      reset_at: new Date(),
      payload
    };
  }

  // No longer needed: verification returns user_id and email
}
