import {
  SubscriptionProps,
  SubscriptionResponse,
  SubscriptionSnapshotProps,
} from "../interfaces";

export class SubscriptionEntity {
  private constructor(private readonly props: SubscriptionProps) {}

  static create(
    props: Omit<SubscriptionProps, "id" | "created_at" | "updated_at">
  ): SubscriptionEntity {
    const now = new Date();
    return new SubscriptionEntity({
      ...props,
      created_at: now,
      updated_at: now,
    });
  }

  static fromPersistence(props: SubscriptionProps): SubscriptionEntity {
    return new SubscriptionEntity({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get userId(): string {
    return this.props.user_id;
  }

  get plan() {
    return this.props.plan;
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

  get startedAt(): Date {
    return this.props.started_at;
  }

  get endsAt(): Date | null | undefined {
    return this.props.ends_at ?? null;
  }

  get canceledAt(): Date | null | undefined {
    return this.props.canceled_at ?? null;
  }

  get provider(): string | null | undefined {
    return this.props.provider ?? null;
  }

  get providerRef(): string | null | undefined {
    return this.props.provider_ref ?? null;
  }

  get metadata(): Record<string, any> {
    return this.props.metadata ?? {};
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  get updatedAt(): Date | undefined {
    return this.props.updated_at;
  }

  update(patch: Partial<SubscriptionProps>): SubscriptionEntity {
    return new SubscriptionEntity({
      ...this.props,
      ...patch,
      updated_at: new Date(),
    });
  }

  snapshot(): SubscriptionSnapshotProps {
    return {
      id: this.props.id,
      user_id: this.props.user_id,
      plan: this.props.plan,
      status: this.props.status,
      amount: this.props.amount,
      currency: this.props.currency,
      started_at: this.props.started_at,
      ends_at: this.props.ends_at ?? null,
      canceled_at: this.props.canceled_at ?? null,
      provider: this.props.provider ?? null,
      provider_ref: this.props.provider_ref ?? null,
      metadata: this.props.metadata ?? {},
    };
  }

  toJSON(): SubscriptionResponse {
    return {
      id: this.props.id!,
      user_id: this.props.user_id,
      plan: this.props.plan,
      status: this.props.status,
      amount: this.props.amount,
      currency: this.props.currency,
      started_at: this.props.started_at,
      ends_at: this.props.ends_at ?? null,
      canceled_at: this.props.canceled_at ?? null,
      provider: this.props.provider ?? null,
      provider_ref: this.props.provider_ref ?? null,
      metadata: this.props.metadata ?? {},
      created_at: this.props.created_at!,
      updated_at: this.props.updated_at!,
    };
  }
}
