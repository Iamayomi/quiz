import {
  ChallengeProps,
  ChallengeSnapshotProps,
} from "../interfaces/challenge.interface";

export class Challenge {
  private constructor(private readonly props: ChallengeProps) { }

  static create(
    props: Omit<ChallengeProps, "id" | "created_at" | "updated_at">
  ): Challenge {
    const now = new Date();
    return new Challenge({
      ...props,
      xp_multiplier: props.xp_multiplier ?? 1,
      is_active: props.is_active ?? true,
      created_at: now,
      updated_at: now,
    });
  }

  static fromPersistence(props: ChallengeProps): Challenge {
    return new Challenge({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get title(): string {
    return this.props.title;
  }

  get description(): string | undefined | null {
    return this.props.description;
  }

  get startDate(): string {
    return this.props.start_date;
  }

  get endDate(): string {
    return this.props.end_date;
  }

  get xpMultiplier(): number {
    return this.props.xp_multiplier;
  }

  get badgeId(): string | undefined | null {
    return this.props.badge_id;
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

  update(patch: Partial<ChallengeProps>): Challenge {
    return new Challenge({
      ...this.props,
      ...patch,
      updated_at: new Date(),
    });
  }

  activate(): Challenge {
    return new Challenge({
      ...this.props,
      is_active: true,
      updated_at: new Date(),
    });
  }

  deactivate(): Challenge {
    return new Challenge({
      ...this.props,
      is_active: false,
      updated_at: new Date(),
    });
  }

  snapshot(): ChallengeSnapshotProps {
    return {
      id: this.props.id,
      title: this.props.title,
      description: this.props.description,
      start_date: this.props.start_date,
      end_date: this.props.end_date,
      xp_multiplier: this.props.xp_multiplier,
      badge_id: this.props.badge_id,
      is_active: this.props.is_active,
    };
  }

  toJSON(): ChallengeProps {
    return { ...this.props };
  }
}
