import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtModule } from "@nestjs/jwt";
import {
  BearerTokenGuard,
  JwtGenerationService,
  JwtValidationService,
  SubscriptionGuard,
  SessionService,
} from "./auth";
import { CacheModule, RedisCacheService } from "./cache";
import { ProviderModule } from "./provider/provider.module";
import { DatabaseModule } from "./database";
import { NotificationModule } from "./notification";

@Module({
  imports: [
    // Database module (exports repository providers)
    DatabaseModule,

    // JWT configuration
    JwtModule.registerAsync({
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>("jwt.secret", "dev-secret-key"),
        signOptions: {
          expiresIn: configService.get<string>("jwt.expires_in", "24h") as any,
        },
      }),
      inject: [ConfigService],
    }),

    // Redis Cache
    CacheModule,

    // Provider Module
    ProviderModule,

    // Notification Queue Module
    NotificationModule,
  ],
  providers: [
    // Auth services
    JwtValidationService,
    JwtGenerationService,
    SessionService,
    BearerTokenGuard,
    SubscriptionGuard,
    // AdminGuard,
    // SystemAdminGuard,
    RedisCacheService,
    // Provider Module
    ProviderModule,
  ],
  exports: [
    // Re-export database module so its providers (e.g., BranchRepository)
    // are available to domain modules importing InfrastructureModule
    DatabaseModule,

    // Auth services
    JwtValidationService,
    JwtGenerationService,
    SessionService,
    BearerTokenGuard,
    SubscriptionGuard,
    // AdminGuard,

    // JWT service
    JwtModule,

    // Redis Cache
    RedisCacheService,

    // Provider Module
    ProviderModule,

    // Notification Queue Module
    NotificationModule,
  ],
})
export class InfrastructureModule { }
