import { Module } from '@nestjs/common';
// Auth use cases


// Auth policies
import { VerifyOtpUseCase, RegisterUseCase } from './use-cases';
import { InfrastructureModule } from '@/infrastructure/infrastructure.module';
import { OtpModule } from '../otp/otp.module';
import { OtpUtil, PasswordUtils } from '@/common';
import { LoginUseCase } from './use-cases/login.use-case';
import { LogoutUseCase } from './use-cases/logout.use-case';


// Import dependencies


@Module({
  imports: [InfrastructureModule, OtpModule],
  providers: [
    // Common utilities
    PasswordUtils,
    OtpUtil,

    // Auth policies
    // UniquenessPolicy,

    // Auth use cases
    RegisterUseCase,
    VerifyOtpUseCase,
    LoginUseCase,
    LogoutUseCase
  ],
  exports: [
    // Auth policies
    // UniquenessPolicy,

    // Auth use cases
    RegisterUseCase,
    VerifyOtpUseCase,
    LoginUseCase,
    LogoutUseCase
  ],
})
export class AuthModule {

}
