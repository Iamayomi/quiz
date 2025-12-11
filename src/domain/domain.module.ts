import { Module } from '@nestjs/common';
import { InfrastructureModule } from '../infrastructure/infrastructure.module';

// Import all domain modules
import { AuthModule } from './auth/auth.module';
import { HealthModule } from './health/health.module';
import { OtpModule } from './otp/otp.module';

@Module({
  imports: [
    InfrastructureModule,
    AuthModule,
    OtpModule,
    HealthModule,
  ],
  exports: [
    // Export individual modules
    AuthModule,
    OtpModule,
    HealthModule,
  ],
})
export class DomainModule {}
