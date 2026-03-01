import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import {
  AdminGetPaymentIssuesUseCase,
  AdminGetPaymentStatsUseCase,
  AdminGetPaymentTransactionsUseCase,
  AdminGetRevenueByChannelUseCase,
  AdminGetRevenueTrendUseCase,
  HandlePaymentWebhookUseCase,
  InitializeSubscriptionPaymentUseCase,
} from "./use-cases";

@Module({
  imports: [InfrastructureModule],
  providers: [
    InitializeSubscriptionPaymentUseCase,
    HandlePaymentWebhookUseCase,
    AdminGetPaymentStatsUseCase,
    AdminGetPaymentTransactionsUseCase,
    AdminGetRevenueByChannelUseCase,
    AdminGetRevenueTrendUseCase,
    AdminGetPaymentIssuesUseCase,
  ],
  exports: [
    InitializeSubscriptionPaymentUseCase,
    HandlePaymentWebhookUseCase,
    AdminGetPaymentStatsUseCase,
    AdminGetPaymentTransactionsUseCase,
    AdminGetRevenueByChannelUseCase,
    AdminGetRevenueTrendUseCase,
    AdminGetPaymentIssuesUseCase,
  ],
})
export class PaymentModule {}
