import { Module } from "@nestjs/common";
import { AuthController } from "./auth/controller/auth.controller";
import { HealthController } from "./health";
import { DomainModule } from "@/domain/domain.module";
import { HealthModule } from "@/domain/health/health.module";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";

/**
 * Presentation Module
 * Contains HTTP controllers
 */
@Module({
  imports: [
    DomainModule,
    HealthModule,
    InfrastructureModule,
  ],
  controllers: [
    AuthController,
    HealthController,
  ],
  exports: [],
})
export class PresentationModule { }
