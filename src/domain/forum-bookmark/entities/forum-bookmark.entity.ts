import { ForumBookmarkEntityType } from "@/common";
import {
  ForumBookmarkProps,
  ForumBookmarkSnapshotProps,
} from "../interfaces/bookmark.interface";

export class ForumBookmark {
  private constructor(private readonly props: ForumBookmarkProps) {}

  static create(
    props: Omit<ForumBookmarkProps, "id" | "created_at">
  ): ForumBookmark {
    const now = new Date();
    return new ForumBookmark({
      ...props,
      created_at: now,
    });
  }

  static fromPersistence(props: ForumBookmarkProps): ForumBookmark {
    return new ForumBookmark({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get userId(): string {
    return this.props.user_id;
  }

  get entityType(): ForumBookmarkEntityType {
    return this.props.entity_type;
  }

  get entityId(): string {
    return this.props.entity_id;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  snapshot(): ForumBookmarkSnapshotProps {
    return {
      id: this.props.id,
      user_id: this.props.user_id,
      entity_type: this.props.entity_type,
      entity_id: this.props.entity_id,
    };
  }

  toJSON(): ForumBookmarkProps {
    return { ...this.props };
  }
}
