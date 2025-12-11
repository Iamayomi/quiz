import { Injectable } from '@nestjs/common';
import { StructuredLogger } from '../../../common/logging/structured-logger';
import { OtpType } from '../../../common/enums/otp.enum';
import { StoreOtpRequest } from '../interfaces/otp.interface';
import { OtpRepository } from '../../../infrastructure/database/repository/otp.repository';

@Injectable()
export class StoreOtpUseCase {
  private readonly logger = new StructuredLogger(StoreOtpUseCase.name);

  private static readonly DEFAULT_EXPIRY_MINUTES = 10;
  private static readonly DEFAULT_MAX_ATTEMPTS = 3;

  constructor(private readonly otpRepository: OtpRepository) {}

  async execute(request: StoreOtpRequest): Promise<void> {
    const {
      reference,
      otp,
      userId,
      email,
      type: providedType,
      expiryMinutes,
      maxAttempts,
    } = request;

    const type = providedType ?? OtpType.EMAIL_VERIFICATION;
    const expiry = expiryMinutes ?? StoreOtpUseCase.DEFAULT_EXPIRY_MINUTES;
    const attempts = maxAttempts ?? StoreOtpUseCase.DEFAULT_MAX_ATTEMPTS;

    const expiresAt = new Date(Date.now() + expiry * 60 * 1000);

    try {
      // 1. Expire previous OTPs (matching your repo naming)
      await this.otpRepository.expirePrevious(userId, type);

      // 2. Create new OTP entry
      const saved = await this.otpRepository.create({
        reference,
        otp,
        userId,
        email,
        type,
        expiresAt,
        maxAttempts: attempts,
      });

      // 3. Log details
      this.logger.info('OTP stored successfully', {
        id: saved.id,
        reference,
        userId,
        email,
        type,
        expiresAt: expiresAt.toISOString(),
      });
    } catch (err) {
      this.logger.debug('Failed to store OTP', {
        reference,
        userId,
        error: err instanceof Error ? err.message : String(err),
      });

      throw err;
    }
  }
}
