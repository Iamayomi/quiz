import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import { GameXpModule } from "@/domain/game-xp/game-xp.module";
import {
  CompleteTaskUseCase,
  GetTasksUseCase,
  GetUserTasksUseCase,
  AdminCreateTaskUseCase,
  AdminUpdateTaskUseCase,
  AdminDeleteTaskUseCase,
  AdminGetTaskUseCase,
  AdminGetTasksUseCase,
} from "./use-cases";

@Module({
  imports: [InfrastructureModule, GameXpModule],
  providers: [
    CompleteTaskUseCase,
    GetTasksUseCase,
    GetUserTasksUseCase,
    AdminCreateTaskUseCase,
    AdminUpdateTaskUseCase,
    AdminDeleteTaskUseCase,
    AdminGetTaskUseCase,
    AdminGetTasksUseCase,
  ],
  exports: [
    CompleteTaskUseCase,
    GetTasksUseCase,
    GetUserTasksUseCase,
    AdminCreateTaskUseCase,
    AdminUpdateTaskUseCase,
    AdminDeleteTaskUseCase,
    AdminGetTaskUseCase,
    AdminGetTasksUseCase,
  ],
})
export class GameTasksModule {}
