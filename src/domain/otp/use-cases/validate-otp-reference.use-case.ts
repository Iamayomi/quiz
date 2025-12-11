import { Injectable } from '@nestjs/common';
import {
  ValidateOtpReferenceRequest,
  ValidateOtpReferenceResponse,
} from '../interfaces/otp.interface';
import { OtpRepository } from '../../../infrastructure/database/repository/otp.repository';

@Injectable()
export class ValidateOtpReferenceUseCase {
  constructor(private readonly otpRepository: OtpRepository) {}

  async execute(
    request: ValidateOtpReferenceRequest,
  ): Promise<ValidateOtpReferenceResponse> {
    const { reference } = request;

    // Fetch active (non-expired, non-used) OTP by reference
    const otp = await this.otpRepository.findActiveByReference(reference);

    if (!otp) {
      return { isValid: false };
    }

    const remainingAttempts = Math.max(0, (otp.maxAttempts ?? 0) - (otp.attempts ?? 0));

    return {
      isValid: true,
      remainingAttempts,
    };
  }
}
