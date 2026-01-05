import { Injectable } from '@nestjs/common';
import { StructuredLogger } from '../../../common';
import { OtpType } from '../../../common/enums/otp.enum';
import {
  VerifyOtpRequest,
  VerifyOtpResponse,
} from '../interfaces/otp.interface';
import { OtpRepository } from '../../../infrastructure/database/repository/otp.repository';

@Injectable()
export class VerifyOtpUseCase {
  private readonly logger = new StructuredLogger(VerifyOtpUseCase.name);

  constructor(private readonly otpRepository: OtpRepository) { }

  /**
   * Delegates verification logic to the repository.verify method which
   * enforces expiry/attempts/mark-as-failed and throws BadRequestException on errors.
   */
  // async execute(request: VerifyOtpRequest): Promise<VerifyOtpResponse> {
  //   const { reference, providedOtp } = request;

  // repository.verify throws BadRequestException for invalid/expired/too-many attempts
  // const verified = await this.otpRepository.verify(reference, providedOtp);

  // this.logger.info('OTP verified', {
  //   reference,
  //   id: verified.id,
  //   userId: verified.userId,
  //   type: verified.type,
  // });

  // return {
  //   success: true,
  //   user_id: verified.userId,
  //   email: verified.email,
  //   type: verified.type as OtpType,
  // };
  // }
}
