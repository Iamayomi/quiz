import {
  ForumThreadViewProps,
  ForumThreadViewSnapshotProps,
} from "../interfaces";

export class ForumThreadView {
  private constructor(private readonly props: ForumThreadViewProps) {}

  static create(
    props: Omit<ForumThreadViewProps, "id" | "viewed_at">
  ): ForumThreadView {
    const now = new Date();
    return new ForumThreadView({
      ...props,
      viewed_at: now,
    });
  }

  static fromPersistence(props: ForumThreadViewProps): ForumThreadView {
    return new ForumThreadView({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get threadId(): string {
    return this.props.thread_id;
  }

  get userId(): string | undefined | null {
    return this.props.user_id;
  }

  get ipAddress(): string | undefined | null {
    return this.props.ip_address;
  }

  get viewedAt(): Date | undefined {
    return this.props.viewed_at;
  }

  get isAnonymous(): boolean {
    return !this.props.user_id;
  }

  snapshot(): ForumThreadViewSnapshotProps {
    return {
      id: this.props.id,
      thread_id: this.props.thread_id,
      user_id: this.props.user_id,
      ip_address: this.props.ip_address,
    };
  }

  toJSON(): ForumThreadViewProps {
    return { ...this.props };
  }
}
