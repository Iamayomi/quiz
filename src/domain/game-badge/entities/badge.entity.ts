import { BadgeConditionType, BadgeRarity } from "@/common";
import { BadgeProps, BadgeSnapshotProps } from "../interfaces/badge.interface";

export class Badge {
  private constructor(private readonly props: BadgeProps) { }

  static create(
    props: Omit<BadgeProps, "id" | "created_at" | "updated_at">
  ): Badge {
    const now = new Date();
    return new Badge({
      ...props,
      is_active: props.is_active ?? true,
      created_at: now,
      updated_at: now,
    });
  }

  static fromPersistence(props: BadgeProps): Badge {
    return new Badge({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get description(): string | undefined | null {
    return this.props.description;
  }

  get iconUrl(): string | undefined | null {
    return this.props.icon_url;
  }

  get rarity(): BadgeRarity {
    return this.props.rarity;
  }

  get conditionType(): BadgeConditionType {
    return this.props.condition_type;
  }

  get conditionValue(): number {
    return this.props.condition_value;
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

  update(patch: Partial<BadgeProps>): Badge {
    return new Badge({
      ...this.props,
      ...patch,
      updated_at: new Date(),
    });
  }

  activate(): Badge {
    return new Badge({
      ...this.props,
      is_active: true,
      updated_at: new Date(),
    });
  }

  deactivate(): Badge {
    return new Badge({
      ...this.props,
      is_active: false,
      updated_at: new Date(),
    });
  }

  snapshot(): BadgeSnapshotProps {
    return {
      id: this.props.id,
      name: this.props.name,
      description: this.props.description,
      icon_url: this.props.icon_url,
      rarity: this.props.rarity,
      condition_type: this.props.condition_type,
      condition_value: this.props.condition_value,
      is_active: this.props.is_active,
    };
  }

  toJSON(): BadgeProps {
    return { ...this.props };
  }
}
