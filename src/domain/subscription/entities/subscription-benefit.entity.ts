import {
  SubscriptionBenefitProps,
  SubscriptionBenefitResponse,
  SubscriptionBenefitSnapshotProps,
} from "../interfaces";

export class SubscriptionBenefitEntity {
  private constructor(private readonly props: SubscriptionBenefitProps) {}

  static create(
    props: Omit<SubscriptionBenefitProps, "id" | "created_at" | "updated_at">
  ): SubscriptionBenefitEntity {
    const now = new Date();
    return new SubscriptionBenefitEntity({
      ...props,
      created_at: now,
      updated_at: now,
    });
  }

  static fromPersistence(
    props: SubscriptionBenefitProps
  ): SubscriptionBenefitEntity {
    return new SubscriptionBenefitEntity({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get title(): string {
    return this.props.title;
  }

  get description(): string {
    return this.props.description;
  }

  get isActive(): boolean {
    return this.props.is_active;
  }

  get sortOrder(): number {
    return this.props.sort_order;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  get updatedAt(): Date | undefined {
    return this.props.updated_at;
  }

  update(patch: Partial<SubscriptionBenefitProps>): SubscriptionBenefitEntity {
    return new SubscriptionBenefitEntity({
      ...this.props,
      ...patch,
      updated_at: new Date(),
    });
  }

  snapshot(): SubscriptionBenefitSnapshotProps {
    return {
      id: this.props.id,
      title: this.props.title,
      description: this.props.description,
      is_active: this.props.is_active,
      sort_order: this.props.sort_order,
    };
  }

  toJSON(): SubscriptionBenefitResponse {
    return {
      id: this.props.id!,
      title: this.props.title,
      description: this.props.description,
      is_active: this.props.is_active,
      sort_order: this.props.sort_order,
      created_at: this.props.created_at!,
      updated_at: this.props.updated_at!,
    };
  }
}
