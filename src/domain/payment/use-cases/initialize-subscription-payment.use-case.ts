import { Injectable } from "@nestjs/common";
import {
  PaymentProvider,
  PaymentStatus,
  StructuredLogger,
  SubscriptionStatus,
} from "@/common";
import {
  PaymentTransactionRepository,
  SubscriptionPlanRepository,
  SubscriptionRepository,
  UserRepository,
} from "@/infrastructure";
import { InitializeSubscriptionPaymentDto } from "@/presentation/subscription/dtos";
import { InitializeSubscriptionPaymentResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";
import { PaymentTransactionEntity } from "../entities";
import { SubscriptionEntity } from "@/domain/subscription/entities";

/**
 * InitializeSubscriptionPaymentUseCase
 * @description Use case for initializing a subscription payment.
 */
@Injectable()
export class InitializeSubscriptionPaymentUseCase {
  private readonly logger = new StructuredLogger(
    InitializeSubscriptionPaymentUseCase.name
  );

  constructor(
    private readonly subscriptionPlanRepository: SubscriptionPlanRepository,
    private readonly subscriptionRepository: SubscriptionRepository,
    private readonly paymentTransactionRepository: PaymentTransactionRepository,
    private readonly userRepository: UserRepository
  ) {}

  async execute(
    payload: InitializeSubscriptionPaymentDto
  ): Promise<InitializeSubscriptionPaymentResponse> {
    try {
      const { user_id, plan_id } = payload;

      this.logger.info("Initializing subscription payment", {
        userId: user_id,
        plan_id,
      });

      if (!user_id) {
        this.logger.warn(
          "Missing user_id in subscription payment initialization",
          {
            user_id,
          }
        );
        return ResponseBuilder.error<InitializeSubscriptionPaymentResponse>(
          createRequiredError("user_id")
        );
      }

      if (!plan_id) {
        this.logger.warn(
          "Missing plan_id in subscription payment initialization",
          {
            user_id,
          }
        );
        return ResponseBuilder.error<InitializeSubscriptionPaymentResponse>(
          createRequiredError("plan_id")
        );
      }

      const user = await this.userRepository.findById(user_id);
      if (!user) {
        this.logger.warn(
          "User not found for subscription payment initialization",
          {
            userId: user_id,
          }
        );
        return ResponseBuilder.error<InitializeSubscriptionPaymentResponse>(
          createNotFoundError("User", "user_id")
        );
      }

      const active =
        await this.subscriptionRepository.findActiveByUserId(user_id);
      if (active) {
        this.logger.warn("Active subscription already exists for user", {
          userId: user_id,
          activeSubscriptionId: active.id,
        });
        return ResponseBuilder.error<InitializeSubscriptionPaymentResponse>(
          createBadRequestError("Active subscription already exists", "plan_id")
        );
      }

      const planDetails =
        await this.subscriptionPlanRepository.findByIdIncludingInactive(
          plan_id
        );
      if (!planDetails) {
        this.logger.warn(
          "Subscription plan not found for subscription payment initialization",
          {
            plan_id,
          }
        );
        return ResponseBuilder.error<InitializeSubscriptionPaymentResponse>(
          createBadRequestError("Invalid subscription plan", "plan_id")
        );
      }
      if (!planDetails.isActive) {
        this.logger.warn(
          "Inactive subscription plan for subscription payment initialization",
          {
            plan_id,
          }
        );
        return ResponseBuilder.error<InitializeSubscriptionPaymentResponse>(
          createBadRequestError("Subscription plan is inactive", "plan_id")
        );
      }

      const subscriptionEntity = SubscriptionEntity.create({
        user_id,
        plan: planDetails.plan,
        status: SubscriptionStatus.PENDING,
        amount: planDetails.price,
        currency: planDetails.currency,
        provider: PaymentProvider.PAYAZA,
        provider_ref: null,
        started_at: new Date(),
        ends_at: null,
        metadata: {
          plan_name: planDetails.name,
        },
      });

      const subscription =
        await this.subscriptionRepository.createEntity(subscriptionEntity);

      const transactionEntity = PaymentTransactionEntity.create({
        user_id,
        subscription_id: subscription.id!,
        plan: planDetails.plan,
        provider: PaymentProvider.PAYAZA,
        provider_reference: null,
        merchant_reference: subscription.id!,
        status: PaymentStatus.PENDING,
        amount: planDetails.price,
        currency: planDetails.currency,
        raw_payload: {
          plan: planDetails.plan,
          plan_name: planDetails.name,
        },
        channel: null,
        response_code: null,
        response_message: null,
        paid_at: null,
      });

      const paymentTransaction =
        await this.paymentTransactionRepository.createEntity(transactionEntity);

      this.logger.info("Subscription payment initialized", {
        subscriptionId: subscription.id,
        transactionId: paymentTransaction.id,
      });

      return ResponseBuilder.success<InitializeSubscriptionPaymentResponse>(
        {
          subscription_id: subscription.id!,
          merchant_reference: subscription.id!,
          transaction_id: paymentTransaction.id!,
          plan: planDetails.plan,
          amount: planDetails.price,
          currency: planDetails.currency,
          customer: {
            email: user.email,
            full_name: user.fullName,
            phone: user.phone,
          },
        },
        "Subscription payment initialized successfully",
        201
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to initialize subscription payment",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<InitializeSubscriptionPaymentResponse>(
        createInternalError("Failed to initialize subscription payment")
      );
    }
  }
}
