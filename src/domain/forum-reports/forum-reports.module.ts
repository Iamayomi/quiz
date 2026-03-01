import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import { RealtimeModule } from "@/infrastructure/realtime";
import {
  CreateForumReportUseCase,
  GetForumReportsUseCase,
  ResolveForumReportUseCase,
} from "../forum-reports";

@Module({
  imports: [InfrastructureModule, RealtimeModule],
  providers: [
    CreateForumReportUseCase,
    ResolveForumReportUseCase,
    GetForumReportsUseCase,
  ],
  exports: [
    CreateForumReportUseCase,
    ResolveForumReportUseCase,
    GetForumReportsUseCase,
  ],
})
export class ForumReportsModule {}
