import { Module } from "@nestjs/common";
import { AuthController } from "./auth/controller/auth.controller";
import { DomainModule } from "domain/domain.module";
import { HealthModule } from "domain/health/health.module";
import { HealthController } from "./health";

/**
 * Presentation Module
 * Contains HTTP controllers for the Gateway Service
 */
@Module({
  imports: [
    DomainModule,
    HealthModule,
  ],
  controllers: [
    AuthController,
    HealthController,
  ],
  exports: [],
})
export class PresentationModule {}
