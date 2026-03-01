import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import {
  AdminGenerateLeaderboardUseCase,
  AdminGetDailyMetricsUseCase,
  AdminUpsertDailyMetricUseCase,
  GetLeaderboardUseCase,
} from "./use-cases";

@Module({
  imports: [InfrastructureModule],
  providers: [
    AdminGenerateLeaderboardUseCase,
    AdminGetDailyMetricsUseCase,
    AdminUpsertDailyMetricUseCase,
    GetLeaderboardUseCase,
  ],
  exports: [
    AdminGenerateLeaderboardUseCase,
    AdminGetDailyMetricsUseCase,
    AdminUpsertDailyMetricUseCase,
    GetLeaderboardUseCase,
  ],
})
export class GameLeaderboardModule {}
