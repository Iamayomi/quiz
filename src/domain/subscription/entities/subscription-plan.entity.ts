import {
  SubscriptionPlanProps,
  SubscriptionPlanResponse,
  SubscriptionPlanSnapshotProps,
} from "../interfaces";

export class SubscriptionPlanEntity {
  private constructor(private readonly props: SubscriptionPlanProps) {}

  static create(
    props: Omit<SubscriptionPlanProps, "id" | "created_at" | "updated_at">
  ): SubscriptionPlanEntity {
    const now = new Date();
    return new SubscriptionPlanEntity({
      ...props,
      created_at: now,
      updated_at: now,
    });
  }

  static fromPersistence(props: SubscriptionPlanProps): SubscriptionPlanEntity {
    return new SubscriptionPlanEntity({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get plan() {
    return this.props.plan;
  }

  get name(): string {
    return this.props.name;
  }

  get price(): number {
    return this.props.price;
  }

  get currency(): string {
    return this.props.currency;
  }

  get billingCycleMonths(): number {
    return this.props.billing_cycle_months;
  }

  get isPopular(): boolean {
    return this.props.is_popular;
  }

  get savingsPercent(): number | null | undefined {
    return this.props.savings_percent ?? null;
  }

  get perks(): string[] {
    return this.props.perks ?? [];
  }

  get isActive(): boolean {
    return this.props.is_active;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  get updatedAt(): Date | undefined {
    return this.props.updated_at;
  }

  update(patch: Partial<SubscriptionPlanProps>): SubscriptionPlanEntity {
    return new SubscriptionPlanEntity({
      ...this.props,
      ...patch,
      updated_at: new Date(),
    });
  }

  snapshot(): SubscriptionPlanSnapshotProps {
    return {
      id: this.props.id,
      plan: this.props.plan,
      name: this.props.name,
      price: this.props.price,
      currency: this.props.currency,
      billing_cycle_months: this.props.billing_cycle_months,
      is_popular: this.props.is_popular,
      savings_percent: this.props.savings_percent ?? null,
      perks: this.props.perks ?? [],
      is_active: this.props.is_active,
    };
  }

  toJSON(): SubscriptionPlanResponse {
    return {
      id: this.props.id!,
      plan: this.props.plan,
      name: this.props.name,
      price: this.props.price,
      currency: this.props.currency,
      billing_cycle_months: this.props.billing_cycle_months,
      is_popular: this.props.is_popular,
      savings_percent: this.props.savings_percent ?? null,
      perks: this.props.perks ?? [],
      is_active: this.props.is_active,
      created_at: this.props.created_at!,
      updated_at: this.props.updated_at!,
    };
  }
}
