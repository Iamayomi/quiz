import {
  UserBadgeProps,
  UserBadgeSnapshotProps,
} from "../interfaces/user-badge.interface";

export class UserBadge {
  private constructor(private readonly props: UserBadgeProps) {}

  static create(
    props: Omit<UserBadgeProps, "id" | "created_at">
  ): UserBadge {
    const now = new Date();
    return new UserBadge({
      ...props,
      earned_at: props.earned_at ?? now,
      created_at: now,
    });
  }

  static fromPersistence(props: UserBadgeProps): UserBadge {
    return new UserBadge({ ...props });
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

  get earnedAt(): Date {
    return this.props.earned_at;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  snapshot(): UserBadgeSnapshotProps {
    return {
      id: this.props.id,
      user_id: this.props.user_id,
      badge_id: this.props.badge_id,
      earned_at: this.props.earned_at,
    };
  }

  toJSON(): UserBadgeProps {
    return { ...this.props };
  }
}
