import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import {
  AdminCreateSubjectUseCase,
  GetAllSubjectsUseCase,
  GetSubjectUseCase,
  AdminUpdateSubjectUseCase,
  AdminDeleteSubjectUseCase,
} from "./use-cases";

@Module({
  imports: [InfrastructureModule],
  providers: [
    AdminCreateSubjectUseCase,
    GetAllSubjectsUseCase,
    GetSubjectUseCase,
    AdminUpdateSubjectUseCase,
    AdminDeleteSubjectUseCase,
  ],
  exports: [
    AdminCreateSubjectUseCase,
    GetAllSubjectsUseCase,
    GetSubjectUseCase,
    AdminUpdateSubjectUseCase,
    AdminDeleteSubjectUseCase,
  ],
})
export class SubjectModule { }
