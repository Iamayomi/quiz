import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import {
  CreateExamSessionUseCase,
  DeleteExamSessionUseCase,
  FinishExamSessionUseCase,
  GetExamSessionSummaryUseCase,
  GetExamSessionUseCase,
  GetExamSessionsUseCase,
  UpdateExamSessionUseCase,
} from "./use-cases";

@Module({
  imports: [InfrastructureModule],
  providers: [
    CreateExamSessionUseCase,
    GetExamSessionUseCase,
    GetExamSessionsUseCase,
    UpdateExamSessionUseCase,
    DeleteExamSessionUseCase,
    FinishExamSessionUseCase,
    GetExamSessionSummaryUseCase,
  ],
  exports: [
    CreateExamSessionUseCase,
    GetExamSessionUseCase,
    GetExamSessionsUseCase,
    UpdateExamSessionUseCase,
    DeleteExamSessionUseCase,
    FinishExamSessionUseCase,
    GetExamSessionSummaryUseCase,
  ],
})
export class ExamSessionsModule {}
