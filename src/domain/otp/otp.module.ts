import { Module } from '@nestjs/common';
import { InfrastructureModule } from '@/infrastructure/infrastructure.module';

// OTP use cases
import { StoreOtpUseCase } from './use-cases/store-otp.use-case';
import { VerifyOtpUseCase } from './use-cases/verify-otp.use-case';
import { ValidateOtpReferenceUseCase } from './use-cases';

@Module({
  imports: [InfrastructureModule],
  providers: [
    // OTP use cases
    StoreOtpUseCase,
    VerifyOtpUseCase,
    ValidateOtpReferenceUseCase
  ],
  exports: [
    // OTP use cases
    StoreOtpUseCase,
    VerifyOtpUseCase,
    ValidateOtpReferenceUseCase
  ],
})
export class OtpModule { }
