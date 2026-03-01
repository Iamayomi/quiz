import { ForumThreadProps, ForumThreadSnapshotProps } from "../interfaces";

export class ForumThread {
  private constructor(private readonly props: ForumThreadProps) {}

  static create(
    props: Omit<ForumThreadProps, "id" | "created_at" | "updated_at">
  ): ForumThread {
    const now = new Date();
    return new ForumThread({
      ...props,
      is_locked: props.is_locked ?? false,
      is_pinned: props.is_pinned ?? false,
      created_at: now,
      updated_at: now,
    });
  }

  static fromPersistence(props: ForumThreadProps): ForumThread {
    return new ForumThread({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get categoryId(): string {
    return this.props.category_id;
  }

  get authorId(): string {
    return this.props.author_id;
  }

  get title(): string {
    return this.props.title;
  }

  get isLocked(): boolean {
    return this.props.is_locked;
  }

  get isPinned(): boolean {
    return this.props.is_pinned;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  get updatedAt(): Date | undefined {
    return this.props.updated_at;
  }

  update(patch: Partial<ForumThreadProps>): ForumThread {
    return new ForumThread({
      ...this.props,
      ...patch,
      updated_at: new Date(),
    });
  }

  lock(): ForumThread {
    return new ForumThread({
      ...this.props,
      is_locked: true,
      updated_at: new Date(),
    });
  }

  unlock(): ForumThread {
    return new ForumThread({
      ...this.props,
      is_locked: false,
      updated_at: new Date(),
    });
  }

  pin(): ForumThread {
    return new ForumThread({
      ...this.props,
      is_pinned: true,
      updated_at: new Date(),
    });
  }

  unpin(): ForumThread {
    return new ForumThread({
      ...this.props,
      is_pinned: false,
      updated_at: new Date(),
    });
  }

  snapshot(): ForumThreadSnapshotProps {
    return {
      id: this.props.id,
      category_id: this.props.category_id,
      author_id: this.props.author_id,
      title: this.props.title,
      is_locked: this.props.is_locked,
      is_pinned: this.props.is_pinned,
    };
  }

  toJSON(): ForumThreadProps {
    return { ...this.props };
  }
}
