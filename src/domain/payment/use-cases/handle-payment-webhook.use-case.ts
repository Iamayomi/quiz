import { Injectable } from "@nestjs/common";
import {
  PaymentProvider,
  PaymentStatus,
  StructuredLogger,
  SubscriptionStatus,
} from "@/common";
import {
  PaymentTransactionRepository,
  PayazaService,
  SubscriptionPlanRepository,
  SubscriptionRepository,
  UserRepository,
} from "@/infrastructure";
import {
  createBadRequestError,
  createForbiddenError,
  createInternalError,
  ResponseBuilder,
} from "@/common/responses";
import { PaymentTransactionEntity } from "../entities";

interface PaymentWebhookRequest {
  rawBody: string;
  headers: Record<string, any>;
  payload: Record<string, any>;
}

@Injectable()
export class HandlePaymentWebhookUseCase {
  private readonly logger = new StructuredLogger(
    HandlePaymentWebhookUseCase.name
  );

  constructor(
    private readonly payazaService: PayazaService,
    private readonly paymentTransactionRepository: PaymentTransactionRepository,
    private readonly subscriptionRepository: SubscriptionRepository,
    private readonly subscriptionPlanRepository: SubscriptionPlanRepository,
    private readonly userRepository: UserRepository
  ) {}

  async execute(request: PaymentWebhookRequest) {
    try {
      const { rawBody, headers, payload } = request;

      const signature = this.payazaService.extractSignature(headers);
      if (
        !signature ||
        !this.payazaService.verifySignature(rawBody, signature)
      ) {
        this.logger.warn("Payaza webhook signature verification failed");
        return ResponseBuilder.error(createForbiddenError("Invalid signature"));
      }

      const merchantReference = this.extractMerchantReference(payload);
      const providerReference = this.extractProviderReference(payload);

      if (!merchantReference && !providerReference) {
        return ResponseBuilder.error(
          createBadRequestError("Missing transaction reference", "reference")
        );
      }

      const status = this.resolvePaymentStatus(payload);
      const amount = this.extractAmount(payload);
      const currency = this.extractCurrency(payload);

      const responseCode =
        payload.response_code ?? payload.responseCode ?? null;
      const responseMessage =
        payload.response_message ?? payload.responseMessage ?? null;
      const channel = payload.channel ?? payload.transaction_type ?? null;

      let transaction =
        (merchantReference
          ? await this.paymentTransactionRepository.findByMerchantReference(
              merchantReference
            )
          : null) ||
        (providerReference
          ? await this.paymentTransactionRepository.findByProviderReference(
              providerReference
            )
          : null);

      let subscription = transaction?.subscriptionId
        ? await this.subscriptionRepository.findById(transaction.subscriptionId)
        : null;

      if (
        !subscription &&
        merchantReference &&
        this.isUuid(merchantReference)
      ) {
        subscription =
          await this.subscriptionRepository.findById(merchantReference);
      }

      if (!transaction) {
        const userId =
          subscription?.userId ??
          (payload.customer?.email_address
            ? (
                await this.userRepository.findByEmail(
                  payload.customer.email_address
                )
              )?.id
            : undefined);

        const transactionEntity = PaymentTransactionEntity.create({
          user_id: userId ?? null,
          subscription_id: subscription?.id ?? null,
          plan: subscription?.plan ?? null,
          provider: PaymentProvider.PAYAZA,
          provider_reference: providerReference ?? null,
          merchant_reference: merchantReference ?? null,
          status,
          amount,
          currency,
          channel,
          response_code: responseCode,
          response_message: responseMessage,
          raw_payload: payload,
          paid_at: status === PaymentStatus.SUCCESS ? new Date() : null,
        });

        transaction =
          await this.paymentTransactionRepository.createEntity(
            transactionEntity
          );
      } else {
        await this.paymentTransactionRepository.updateById(transaction.id!, {
          provider_reference:
            providerReference ?? transaction.providerReference,
          merchant_reference:
            merchantReference ?? transaction.merchantReference,
          status,
          amount: amount || transaction.amount,
          currency: currency ?? transaction.currency,
          channel: channel ?? transaction.channel,
          response_code: responseCode,
          response_message: responseMessage,
          raw_payload: payload,
          paid_at:
            status === PaymentStatus.SUCCESS ? new Date() : transaction.paidAt,
        });
      }

      if (subscription) {
        if (status === PaymentStatus.SUCCESS) {
          if (subscription.status !== SubscriptionStatus.ACTIVE) {
            const planDetails =
              await this.subscriptionPlanRepository.findByPlan(
                subscription.plan
              );
            if (planDetails) {
              const startedAt = new Date();
              const endsAt = this.addMonths(
                startedAt,
                planDetails.billingCycleMonths
              );
              await this.subscriptionRepository.updateById(subscription.id!, {
                status: SubscriptionStatus.ACTIVE,
                started_at: startedAt,
                ends_at: endsAt,
                provider_ref: providerReference ?? merchantReference ?? null,
                amount: amount || subscription.amount,
                currency: currency ?? subscription.currency,
              });
              await this.userRepository.updateById(subscription.userId, {
                is_subscribed: true,
              });
            }
          }
        } else if (
          status === PaymentStatus.FAILED &&
          subscription.status === SubscriptionStatus.PENDING
        ) {
          await this.subscriptionRepository.updateById(subscription.id!, {
            status: SubscriptionStatus.CANCELED,
            canceled_at: new Date(),
          });
          await this.userRepository.updateById(subscription.userId, {
            is_subscribed: false,
          });
        }
      }

      return ResponseBuilder.success(
        { received: true },
        "Webhook received",
        200
      );
    } catch (error) {
      this.logger.error(
        "Failed to handle payment webhook",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error(
        createInternalError("Failed to handle payment webhook")
      );
    }
  }

  private extractMerchantReference(
    payload: Record<string, any>
  ): string | null {
    const value =
      payload.merchant_reference ??
      payload.narration ??
      payload.transaction_reference ??
      null;
    if (!value) return null;
    return String(value);
  }

  private extractProviderReference(
    payload: Record<string, any>
  ): string | null {
    const value = payload.transaction_reference ?? payload.session_id ?? null;
    if (!value) return null;
    return String(value);
  }

  private extractAmount(payload: Record<string, any>): number {
    const amount =
      payload.amount_received ?? payload.request_amount ?? payload.amount ?? 0;
    return Number(amount) || 0;
  }

  private extractCurrency(payload: Record<string, any>): string {
    return payload.currency ?? payload.currency_code ?? "NGN";
  }

  private resolvePaymentStatus(payload: Record<string, any>): PaymentStatus {
    const responseCode = payload.response_code ?? payload.responseCode;
    const statusText = String(
      payload.transaction_status ?? payload.status ?? ""
    ).toLowerCase();

    const isSuccess =
      responseCode === "00" ||
      statusText.includes("success") ||
      statusText.includes("completed") ||
      statusText.includes("funds received");

    const isFailed =
      payload.is_reversed === true ||
      statusText.includes("failure") ||
      statusText.includes("failed") ||
      (responseCode && responseCode !== "00");

    if (isSuccess) return PaymentStatus.SUCCESS;
    if (isFailed) return PaymentStatus.FAILED;
    return PaymentStatus.PENDING;
  }

  private addMonths(date: Date, months: number): Date {
    const result = new Date(date);
    result.setMonth(result.getMonth() + months);
    return result;
  }

  private isUuid(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value
    );
  }
}
