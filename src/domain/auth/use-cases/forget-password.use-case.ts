import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { StructuredLogger } from '../../../common/logging/structured-logger';
import { StoreOtpUseCase } from '../../otp/use-cases/store-otp.use-case';
import { OtpUtil } from '../../../common/utils/otp.util';
import { OtpType } from '../../../common/enums/otp.enum';
import { ForgotPasswordDto } from '@/presentation/auth/dto';
import { UserRepository } from '@/infrastructure';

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
  ) { }

  async execute(
    payload: ForgotPasswordDto,
  ) {
    const identifier = payload.identifier;
    this.logger.info('Processing forgot password payload', {
      identifier: identifier,
    });

    // Find user by identifier (email)
    const user = await this.userRepository.findByEmail(identifier);

    if (!user) {
      this.logger.warn('Forgot password for non-existent identifier', {
        identifier,
      });
      throw new BadRequestException('User not found');
    }

    // Generate reset token using OTP system
    const resetToken = this.otpUtil.generate6DigitOtp();
    const resetReference = this.otpUtil.generateOtpReference(
      identifier,
      'PASSWORD_RESET',
    );

    // Store reset token using OTP system (15 minute expiry)
    await this.storeOtpUseCase.execute({
      reference: resetReference,
      otp: resetToken,
      userId: user.id!,
      email: user.email,
      type: OtpType.PASSWORD_RESET,
      expiryMinutes: 15,
    });


    this.logger.info('Forgot password processed successfully', {
      userId: user.id!,
      resetReference,
    });

    return {
      reset_reference: resetReference,
      reset_token_sent_at: new Date(),
      payload
    };
  }
}
