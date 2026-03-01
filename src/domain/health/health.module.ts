import { Module } from "@nestjs/common";
import { InfrastructureModule } from "../../infrastructure/infrastructure.module";

// Health use cases
import { CheckHealthUseCase } from "./use-cases/check-health.use-case";
import { WatchHealthUseCase } from "./use-cases/watch-health.use-case";

@Module({
  imports: [InfrastructureModule],
  providers: [
    // Health use cases
    CheckHealthUseCase,
    WatchHealthUseCase,
  ],
  exports: [
    // Health use cases
    CheckHealthUseCase,
    WatchHealthUseCase,
  ],
})
export class HealthModule { }
