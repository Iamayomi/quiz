import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ProviderModule } from "../provider/provider.module";
import { NotificationQueueService } from "./notification-queue.service";
import { NotificationService } from "./notification.service";
import { NotificationWorkerService } from "./notification-worker.service";

@Module({
  imports: [ConfigModule, ProviderModule],
  providers: [
    NotificationQueueService,
    NotificationService,
    NotificationWorkerService,
  ],
  exports: [NotificationQueueService, NotificationService],
})
export class NotificationModule {}
