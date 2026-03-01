import { ForumPostProps, ForumPostSnapshotProps } from "../interfaces";

export class ForumPost {
  private constructor(private readonly props: ForumPostProps) {}

  static create(
    props: Omit<ForumPostProps, "id" | "created_at" | "updated_at">
  ): ForumPost {
    const now = new Date();
    return new ForumPost({
      ...props,
      tags: props.tags ?? [],
      created_at: now,
      updated_at: now,
    });
  }

  static fromPersistence(props: ForumPostProps): ForumPost {
    return new ForumPost({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get threadId(): string {
    return this.props.thread_id;
  }

  get authorId(): string {
    return this.props.author_id;
  }

  get parentPostId(): string | undefined | null {
    return this.props.parent_post_id;
  }

  get content(): string {
    return this.props.content;
  }

  get tags(): string[] {
    return this.props.tags;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  get updatedAt(): Date | undefined {
    return this.props.updated_at;
  }

  update(patch: Partial<ForumPostProps>): ForumPost {
    return new ForumPost({
      ...this.props,
      ...patch,
      updated_at: new Date(),
    });
  }

  updateContent(content: string): ForumPost {
    return new ForumPost({
      ...this.props,
      content,
      updated_at: new Date(),
    });
  }

  addTag(tag: string): ForumPost {
    if (this.props.tags.includes(tag)) {
      return this;
    }
    return new ForumPost({
      ...this.props,
      tags: [...this.props.tags, tag],
      updated_at: new Date(),
    });
  }

  removeTag(tag: string): ForumPost {
    return new ForumPost({
      ...this.props,
      tags: this.props.tags.filter(t => t !== tag),
      updated_at: new Date(),
    });
  }

  snapshot(): ForumPostSnapshotProps {
    return {
      id: this.props.id,
      thread_id: this.props.thread_id,
      author_id: this.props.author_id,
      parent_post_id: this.props.parent_post_id,
      content: this.props.content,
      tags: this.props.tags,
    };
  }

  toJSON(): ForumPostProps {
    return { ...this.props };
  }
}
