import {
  BadgeProgressProps,
  BadgeProgressSnapshotProps,
} from "../interfaces/badge-progress.interface";

export class BadgeProgress {
  private constructor(private readonly props: BadgeProgressProps) {}

  static create(
    props: Omit<BadgeProgressProps, "id" | "created_at" | "updated_at">
  ): BadgeProgress {
    const now = new Date();
    return new BadgeProgress({
      ...props,
      progress_value: props.progress_value ?? 0,
      completed: props.completed ?? false,
      created_at: now,
      updated_at: now,
    });
  }

  static fromPersistence(props: BadgeProgressProps): BadgeProgress {
    return new BadgeProgress({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get userId(): string {
    return this.props.user_id;
  }

  get badgeId(): string {
    return this.props.badge_id;
  }

  get progressValue(): number {
    return this.props.progress_value;
  }

  get completed(): boolean {
    return this.props.completed;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  get updatedAt(): Date | undefined {
    return this.props.updated_at;
  }

  update(patch: Partial<BadgeProgressProps>): BadgeProgress {
    return new BadgeProgress({
      ...this.props,
      ...patch,
      updated_at: new Date(),
    });
  }

  snapshot(): BadgeProgressSnapshotProps {
    return {
      id: this.props.id,
      user_id: this.props.user_id,
      badge_id: this.props.badge_id,
      progress_value: this.props.progress_value,
      completed: this.props.completed,
    };
  }

  toJSON(): BadgeProgressProps {
    return { ...this.props };
  }
}
