import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import {
  GetActivityEventsUseCase,
  LogActivityEventUseCase,
  RecordStreakActivityUseCase,
  GetUserStreakUseCase,
} from "./use-cases";

@Module({
  imports: [InfrastructureModule],
  providers: [
    GetActivityEventsUseCase,
    LogActivityEventUseCase,
    RecordStreakActivityUseCase,
    GetUserStreakUseCase,
  ],
  exports: [
    GetActivityEventsUseCase,
    LogActivityEventUseCase,
    RecordStreakActivityUseCase,
    GetUserStreakUseCase,
  ],
})
export class GameActivityModule {}
