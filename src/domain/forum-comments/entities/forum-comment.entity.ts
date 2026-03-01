import {
  ForumCommentProps,
  ForumCommentSnapshotProps,
} from "../interfaces/forum-comment.interface";

export class ForumComment {
  private constructor(private readonly props: ForumCommentProps) {}

  static create(
    props: Omit<
      ForumCommentProps,
      "id" | "created_at" | "updated_at" | "deleted_at"
    >
  ): ForumComment {
    const now = new Date();
    return new ForumComment({
      ...props,
      is_edited: props.is_edited ?? false,
      deleted_at: null,
      created_at: now,
      updated_at: now,
    });
  }

  static fromPersistence(props: ForumCommentProps): ForumComment {
    return new ForumComment({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get postId(): string {
    return this.props.post_id;
  }

  get authorId(): string {
    return this.props.author_id;
  }

  get parentCommentId(): string | undefined | null {
    return this.props.parent_comment_id;
  }

  get content(): string {
    return this.props.content;
  }

  get isEdited(): boolean {
    return this.props.is_edited;
  }

  get deletedAt(): Date | null | undefined {
    return this.props.deleted_at;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  get updatedAt(): Date | undefined {
    return this.props.updated_at;
  }

  get isDeleted(): boolean {
    return !!this.props.deleted_at;
  }

  update(patch: Partial<ForumCommentProps>): ForumComment {
    return new ForumComment({
      ...this.props,
      ...patch,
      updated_at: new Date(),
    });
  }

  updateContent(content: string): ForumComment {
    return new ForumComment({
      ...this.props,
      content,
      is_edited: true,
      updated_at: new Date(),
    });
  }

  softDelete(): ForumComment {
    return new ForumComment({
      ...this.props,
      deleted_at: new Date(),
      updated_at: new Date(),
    });
  }

  restore(): ForumComment {
    return new ForumComment({
      ...this.props,
      deleted_at: null,
      updated_at: new Date(),
    });
  }

  snapshot(): ForumCommentSnapshotProps {
    return {
      id: this.props.id,
      post_id: this.props.post_id,
      author_id: this.props.author_id,
      parent_comment_id: this.props.parent_comment_id,
      content: this.props.content,
      is_edited: this.props.is_edited,
    };
  }

  toJSON(): ForumCommentProps {
    return { ...this.props };
  }
}
