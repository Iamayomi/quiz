import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import {
  AdminDeleteNotificationTemplateUseCase,
  AdminGetNotificationAnalyticsUseCase,
  AdminGetNotificationTemplatesUseCase,
  AdminGetNotificationUseCase,
  AdminGetNotificationsUseCase,
  AdminRetryNotificationUseCase,
  AdminUpsertNotificationTemplateUseCase,
} from "./use-cases";

@Module({
  imports: [InfrastructureModule],
  providers: [
    AdminGetNotificationTemplatesUseCase,
    AdminUpsertNotificationTemplateUseCase,
    AdminDeleteNotificationTemplateUseCase,
    AdminGetNotificationsUseCase,
    AdminGetNotificationUseCase,
    AdminRetryNotificationUseCase,
    AdminGetNotificationAnalyticsUseCase,
  ],
  exports: [
    AdminGetNotificationTemplatesUseCase,
    AdminUpsertNotificationTemplateUseCase,
    AdminDeleteNotificationTemplateUseCase,
    AdminGetNotificationsUseCase,
    AdminGetNotificationUseCase,
    AdminRetryNotificationUseCase,
    AdminGetNotificationAnalyticsUseCase,
  ],
})
export class NotificationModule {}
