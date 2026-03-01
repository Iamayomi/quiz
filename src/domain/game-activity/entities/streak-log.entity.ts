import {
  StreakLogProps,
  StreakLogSnapshotProps,
} from "../interfaces/streak-log.interface";

export class StreakLog {
  private constructor(private readonly props: StreakLogProps) {}

  static create(
    props: Omit<StreakLogProps, "id" | "created_at">
  ): StreakLog {
    const now = new Date();
    return new StreakLog({
      ...props,
      created_at: now,
    });
  }

  static fromPersistence(props: StreakLogProps): StreakLog {
    return new StreakLog({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get userId(): string {
    return this.props.user_id;
  }

  get streakDay(): number {
    return this.props.streak_day;
  }

  get activityDate(): string {
    return this.props.activity_date;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  snapshot(): StreakLogSnapshotProps {
    return {
      id: this.props.id,
      user_id: this.props.user_id,
      streak_day: this.props.streak_day,
      activity_date: this.props.activity_date,
    };
  }

  toJSON(): StreakLogProps {
    return { ...this.props };
  }
}
