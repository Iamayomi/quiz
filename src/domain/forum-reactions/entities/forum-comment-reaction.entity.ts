import { ForumCommentReactionType } from "@/common";
import {
  ForumCommentReactionProps,
  ForumCommentReactionSnapshotProps,
} from "../interfaces";

export class ForumCommentReaction {
  private constructor(private readonly props: ForumCommentReactionProps) {}

  static create(
    props: Omit<ForumCommentReactionProps, "id" | "created_at">
  ): ForumCommentReaction {
    const now = new Date();
    return new ForumCommentReaction({
      ...props,
      created_at: now,
    });
  }

  static fromPersistence(
    props: ForumCommentReactionProps
  ): ForumCommentReaction {
    return new ForumCommentReaction({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get commentId(): string {
    return this.props.comment_id;
  }

  get userId(): string {
    return this.props.user_id;
  }

  get reactionType(): ForumCommentReactionType {
    return this.props.reaction_type;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  changeReaction(reactionType: ForumCommentReactionType): ForumCommentReaction {
    return new ForumCommentReaction({
      ...this.props,
      reaction_type: reactionType,
    });
  }

  snapshot(): ForumCommentReactionSnapshotProps {
    return {
      id: this.props.id,
      comment_id: this.props.comment_id,
      user_id: this.props.user_id,
      reaction_type: this.props.reaction_type,
    };
  }

  toJSON(): ForumCommentReactionProps {
    return { ...this.props };
  }
}
