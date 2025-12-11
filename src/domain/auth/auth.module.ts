import { Module } from '@nestjs/common';
// Auth use cases


// Auth policies
// import { UniquenessPolicy } from './policies/uniqueness.policy';
import { OtpUtil, PasswordUtils } from '@common/utils';
import { RegisterUseCase } from './use-cases';
import { OtpModule } from 'domain/otp/otp.module';
import { InfrastructureModule } from 'infrastructure/infrastructure.module';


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
  ],
  exports: [
    // Auth policies
    // UniquenessPolicy,

    // Auth use cases
    RegisterUseCase,
  ],
})
export class AuthModule {

}
