import {
  DailyMetricProps,
  DailyMetricSnapshotProps,
} from "../interfaces/daily-metric.interface";

export class DailyMetric {
  private constructor(private readonly props: DailyMetricProps) {}

  static create(
    props: Omit<DailyMetricProps, "id" | "created_at" | "updated_at">
  ): DailyMetric {
    const now = new Date();
    return new DailyMetric({
      ...props,
      active_users: props.active_users ?? 0,
      xp_distributed: props.xp_distributed ?? 0,
      badges_awarded: props.badges_awarded ?? 0,
      engagement_rate: props.engagement_rate ?? 0,
      created_at: now,
      updated_at: now,
    });
  }

  static fromPersistence(props: DailyMetricProps): DailyMetric {
    return new DailyMetric({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get date(): string {
    return this.props.date;
  }

  get activeUsers(): number {
    return this.props.active_users;
  }

  get xpDistributed(): number {
    return this.props.xp_distributed;
  }

  get badgesAwarded(): number {
    return this.props.badges_awarded;
  }

  get engagementRate(): number {
    return this.props.engagement_rate;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  get updatedAt(): Date | undefined {
    return this.props.updated_at;
  }

  update(patch: Partial<DailyMetricProps>): DailyMetric {
    return new DailyMetric({
      ...this.props,
      ...patch,
      updated_at: new Date(),
    });
  }

  snapshot(): DailyMetricSnapshotProps {
    return {
      id: this.props.id,
      date: this.props.date,
      active_users: this.props.active_users,
      xp_distributed: this.props.xp_distributed,
      badges_awarded: this.props.badges_awarded,
      engagement_rate: this.props.engagement_rate,
    };
  }

  toJSON(): DailyMetricProps {
    return { ...this.props };
  }
}
