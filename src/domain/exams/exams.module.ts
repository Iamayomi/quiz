import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import {
  AdminGetExamsUseCase,
  AdminGetExamDashboardUseCase,
  ArchiveExamUseCase,
  CreateExamsUseCase,
  DeleteExamUseCase,
  GetExamUseCase,
  UpdateExamsUseCase,
} from "./use-cases";

@Module({
  imports: [InfrastructureModule],
  providers: [
    CreateExamsUseCase,
    AdminGetExamDashboardUseCase,
    DeleteExamUseCase,
    AdminGetExamsUseCase,
    ArchiveExamUseCase,
    GetExamUseCase,
    UpdateExamsUseCase,
  ],
  exports: [
    CreateExamsUseCase,
    AdminGetExamsUseCase,
    DeleteExamUseCase,
    AdminGetExamDashboardUseCase,
    ArchiveExamUseCase,
    GetExamUseCase,
    UpdateExamsUseCase,
  ],
})
export class ExamsModule { }
