import {
  PaymentTransactionProps,
  PaymentTransactionResponse,
  PaymentTransactionSnapshotProps,
} from "../interfaces";

export class PaymentTransactionEntity {
  private constructor(private readonly props: PaymentTransactionProps) {}

  static create(
    props: Omit<PaymentTransactionProps, "id" | "created_at" | "updated_at">
  ): PaymentTransactionEntity {
    const now = new Date();
    return new PaymentTransactionEntity({
      ...props,
      created_at: now,
      updated_at: now,
    });
  }

  static fromPersistence(
    props: PaymentTransactionProps
  ): PaymentTransactionEntity {
    return new PaymentTransactionEntity({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get userId(): string | null | undefined {
    return this.props.user_id ?? null;
  }

  get subscriptionId(): string | null | undefined {
    return this.props.subscription_id ?? null;
  }

  get plan() {
    return this.props.plan ?? null;
  }

  get provider() {
    return this.props.provider;
  }

  get providerReference(): string | null | undefined {
    return this.props.provider_reference ?? null;
  }

  get merchantReference(): string | null | undefined {
    return this.props.merchant_reference ?? null;
  }

  get status() {
    return this.props.status;
  }

  get amount(): number {
    return this.props.amount;
  }

  get currency(): string {
    return this.props.currency;
  }

  get channel(): string | null | undefined {
    return this.props.channel ?? null;
  }

  get responseCode(): string | null | undefined {
    return this.props.response_code ?? null;
  }

  get responseMessage(): string | null | undefined {
    return this.props.response_message ?? null;
  }

  get rawPayload(): Record<string, any> {
    return this.props.raw_payload ?? {};
  }

  get paidAt(): Date | null | undefined {
    return this.props.paid_at ?? null;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  get updatedAt(): Date | undefined {
    return this.props.updated_at;
  }

  update(patch: Partial<PaymentTransactionProps>): PaymentTransactionEntity {
    return new PaymentTransactionEntity({
      ...this.props,
      ...patch,
      updated_at: new Date(),
    });
  }

  snapshot(): PaymentTransactionSnapshotProps {
    return {
      id: this.props.id,
      user_id: this.props.user_id ?? null,
      subscription_id: this.props.subscription_id ?? null,
      plan: this.props.plan ?? null,
      provider: this.props.provider,
      provider_reference: this.props.provider_reference ?? null,
      merchant_reference: this.props.merchant_reference ?? null,
      status: this.props.status,
      amount: this.props.amount,
      currency: this.props.currency,
      channel: this.props.channel ?? null,
      response_code: this.props.response_code ?? null,
      response_message: this.props.response_message ?? null,
      raw_payload: this.props.raw_payload ?? {},
      paid_at: this.props.paid_at ?? null,
    };
  }

  toJSON(): PaymentTransactionResponse {
    return {
      id: this.props.id!,
      user_id: this.props.user_id ?? null,
      subscription_id: this.props.subscription_id ?? null,
      plan: this.props.plan ?? null,
      provider: this.props.provider,
      provider_reference: this.props.provider_reference ?? null,
      merchant_reference: this.props.merchant_reference ?? null,
      status: this.props.status,
      amount: this.props.amount,
      currency: this.props.currency,
      channel: this.props.channel ?? null,
      response_code: this.props.response_code ?? null,
      response_message: this.props.response_message ?? null,
      raw_payload: this.props.raw_payload ?? {},
      paid_at: this.props.paid_at ?? null,
      created_at: this.props.created_at!,
      updated_at: this.props.updated_at!,
    };
  }
}
