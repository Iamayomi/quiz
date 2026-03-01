import {
  UserStreakProps,
  UserStreakSnapshotProps,
} from "../interfaces/user-streak.interface";

export class UserStreak {
  private constructor(private readonly props: UserStreakProps) { }

  static create(
    props: Omit<UserStreakProps, "id" | "created_at" | "updated_at">
  ): UserStreak {
    const now = new Date();
    return new UserStreak({
      ...props,
      current_streak: props.current_streak ?? 0,
      longest_streak: props.longest_streak ?? 0,
      is_active: props.is_active ?? true,
      last_activity_date: props.last_activity_date ?? null,
      created_at: now,
      updated_at: now,
    });
  }

  static fromPersistence(props: UserStreakProps): UserStreak {
    return new UserStreak({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get userId(): string {
    return this.props.user_id;
  }

  get currentStreak(): number {
    return this.props.current_streak;
  }

  get longestStreak(): number {
    return this.props.longest_streak;
  }

  get lastActivityDate(): string | null {
    return this.props.last_activity_date;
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

  update(patch: Partial<UserStreakProps>): UserStreak {
    return new UserStreak({
      ...this.props,
      ...patch,
      updated_at: new Date(),
    });
  }

  recordActivity(activityDate: Date): UserStreak {
    const toDateString = (value: Date | string) => {
      const date = value instanceof Date ? value : new Date(value);
      if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
      return date.toISOString().slice(0, 10);
    };

    const nextDateStr = toDateString(activityDate);
    const lastDateStr = this.props.last_activity_date
      ? toDateString(this.props.last_activity_date)
      : null;

    if (lastDateStr === nextDateStr) {
      return this;
    }

    const dayMs = 24 * 60 * 60 * 1000;
    const lastDate = lastDateStr
      ? new Date(`${lastDateStr}T00:00:00.000Z`)
      : null;
    const nextDate = new Date(`${nextDateStr}T00:00:00.000Z`);

    let current = this.props.current_streak;
    if (!lastDate) {
      current = 1;
    } else {
      const diffDays = Math.round(
        (nextDate.getTime() - lastDate.getTime()) / dayMs
      );
      if (diffDays === 1) {
        current = current + 1;
      } else {
        current = 1;
      }
    }

    const longest = Math.max(this.props.longest_streak, current);

    return this.update({
      current_streak: current,
      longest_streak: longest,
      last_activity_date: nextDateStr,
      is_active: true,
    });
  }

  snapshot(): UserStreakSnapshotProps {
    return {
      id: this.props.id,
      user_id: this.props.user_id,
      current_streak: this.props.current_streak,
      longest_streak: this.props.longest_streak,
      last_activity_date: this.props.last_activity_date,
      is_active: this.props.is_active,
    };
  }

  toJSON(): UserStreakProps {
    return { ...this.props };
  }
}
