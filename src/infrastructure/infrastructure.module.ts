import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { DatabaseModule, UserRepository } from './database';
import { OtpRepository } from './database/repository/otp.repository';
import { BearerTokenGuard, JwtGenerationService, JwtValidationService, SessionService } from './auth';
import { CacheModule, RedisCacheService } from './cache';


@Module({
  imports: [
    // Database module (exports repository providers)
    DatabaseModule,

    // JWT configuration
    JwtModule.registerAsync({
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('jwt.secret', 'dev-secret-key'),
        signOptions: {
          expiresIn: configService.get<string>('jwt.expires_in', '24h') as any,
        },
      }),
      inject: [ConfigService],
    }),

    // Redis Cache
    CacheModule,
  ],
  providers: [
    // Database repositories
    UserRepository,
    OtpRepository,

    // Auth services
    JwtValidationService,
    JwtGenerationService,
    SessionService,
    BearerTokenGuard,
    // AdminGuard,
    // SystemAdminGuard,
    RedisCacheService,
  ],
  exports: [
    // Re-export database module so its providers (e.g., BranchRepository)
    // are available to domain modules importing InfrastructureModule
    DatabaseModule,

    // Repositories
    UserRepository,
    OtpRepository,


    // Auth services
    JwtValidationService,
    JwtGenerationService,
    SessionService,
    BearerTokenGuard,
    // AdminGuard,

    // JWT service
    JwtModule,

    // Redis Cache
    RedisCacheService,
  ],
})
export class InfrastructureModule { }
