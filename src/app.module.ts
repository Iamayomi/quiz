import { Logger, Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_FILTER, APP_INTERCEPTOR } from "@nestjs/core";
import { ThrottlerModule } from "@nestjs/throttler";
import { BootstrapModule } from "./bootstrap/bootstrap.module";
import { MainBootstrapModule } from "./bootstrap/main.bootstrap";
import { configurationFactory } from "./config";
import { LoggingInterceptor, ResponseInterceptor } from "./common/interceptors";
import { HttpExceptionFilter, RATE_LIMIT_CONSTANTS } from "./common";
import { PresentationModule } from "./presentation/presentation.module";
import { InfrastructureModule } from "./infrastructure/infrastructure.module";
import { SeedingModule } from "./infrastructure/database/seeding/seeding.module";

/**
 * Gateway Service Root Module
 * Lightweight orchestration for API Gateway functionality
 */
@Module({
  imports: [
    // Global configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configurationFactory],
      envFilePath: [".env.local", ".env"],
      validationOptions: {
        allowUnknown: true,
        abortEarly: false,
      },
    }),

    // Rate limiting for Gateway protection
    ThrottlerModule.forRootAsync({
      useFactory: () => ({
        throttlers: [
          {
            name: "global",
            ttl: RATE_LIMIT_CONSTANTS.DEFAULT_WINDOW_MS,
            limit: RATE_LIMIT_CONSTANTS.DEFAULT_MAX_REQUESTS,
          },
          {
            name: "per-user",
            ttl: RATE_LIMIT_CONSTANTS.PER_USER_WINDOW_MS,
            limit: RATE_LIMIT_CONSTANTS.PER_USER_MAX_REQUESTS,
          },
        ],
      }),
    }),

    // Bootstrap services
    MainBootstrapModule,
    BootstrapModule,
    InfrastructureModule,
    PresentationModule,
    SeedingModule,
  ],
  providers: [
    // Global request logging
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },

    // Global response formatting
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseInterceptor,
    },

    // Global protobuf enum cleanup - DISABLED: Using enums: Number in proto-loader instead
    // {
    //   provide: APP_INTERCEPTOR,
    //   useClass: ResponseCleanupInterceptor,
    // },

    // Global exception handling
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class AppModule {
  private readonly logger = new Logger(AppModule.name);

  constructor() {
    this.logger.log("Elevot API Service - Application Module Initialized");
  }
}
