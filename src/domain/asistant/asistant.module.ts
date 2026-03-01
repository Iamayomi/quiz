import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import {
  AdminGetAsistantDashboardUseCase,
  GetAsistantSessionMessagesUseCase,
  GetAsistantSessionsUseCase,
  GetAsistantSettingsUseCase,
  SendAsistantMessageUseCase,
  SubmitAsistantFeedbackUseCase,
  UpdateAsistantSettingsUseCase,
  UploadAsistantAssetUseCase,
} from "./use-cases";

@Module({
  imports: [InfrastructureModule],
  providers: [
    SendAsistantMessageUseCase,
    GetAsistantSessionsUseCase,
    GetAsistantSessionMessagesUseCase,
    UploadAsistantAssetUseCase,
    GetAsistantSettingsUseCase,
    UpdateAsistantSettingsUseCase,
    SubmitAsistantFeedbackUseCase,
    AdminGetAsistantDashboardUseCase,
  ],
  exports: [
    SendAsistantMessageUseCase,
    GetAsistantSessionsUseCase,
    GetAsistantSessionMessagesUseCase,
    UploadAsistantAssetUseCase,
    GetAsistantSettingsUseCase,
    UpdateAsistantSettingsUseCase,
    SubmitAsistantFeedbackUseCase,
    AdminGetAsistantDashboardUseCase,
  ],
})
export class AsistantModule {}
