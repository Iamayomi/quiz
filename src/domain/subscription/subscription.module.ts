import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import {
  AdminCreateSubscriptionPlanUseCase,
  AdminDeleteSubscriptionPlanUseCase,
  AdminGetActiveSubscriptionPlansUseCase,
  AdminUpdateSubscriptionPlanUseCase,
  CancelSubscriptionUseCase,
  GetCurrentSubscriptionUseCase,
  GetSubscriptionPlanUseCase,
  GetSubscriptionPlansUseCase,
  StartSubscriptionUseCase,
} from "./use-cases";
@Module({
  imports: [InfrastructureModule],
  providers: [
    AdminCreateSubscriptionPlanUseCase,
    AdminUpdateSubscriptionPlanUseCase,
    AdminDeleteSubscriptionPlanUseCase,
    AdminGetActiveSubscriptionPlansUseCase,
    GetSubscriptionPlansUseCase,
    GetSubscriptionPlanUseCase,
    GetCurrentSubscriptionUseCase,
    StartSubscriptionUseCase,
    CancelSubscriptionUseCase,
  ],
  exports: [
    AdminCreateSubscriptionPlanUseCase,
    AdminUpdateSubscriptionPlanUseCase,
    AdminDeleteSubscriptionPlanUseCase,
    AdminGetActiveSubscriptionPlansUseCase,
    GetSubscriptionPlansUseCase,
    GetSubscriptionPlanUseCase,
    GetCurrentSubscriptionUseCase,
    StartSubscriptionUseCase,
    CancelSubscriptionUseCase,
  ],
})
export class SubscriptionModule {}
