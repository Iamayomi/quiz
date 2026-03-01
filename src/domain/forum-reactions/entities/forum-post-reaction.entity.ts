import { ForumPostReactionType } from "@/common";
import {
  ForumPostReactionProps,
  ForumPostReactionSnapshotProps,
} from "../interfaces";

export class ForumPostReaction {
  private constructor(private readonly props: ForumPostReactionProps) {}

  static create(
    props: Omit<ForumPostReactionProps, "id" | "created_at">
  ): ForumPostReaction {
    const now = new Date();
    return new ForumPostReaction({
      ...props,
      created_at: now,
    });
  }

  static fromPersistence(props: ForumPostReactionProps): ForumPostReaction {
    return new ForumPostReaction({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get postId(): string {
    return this.props.post_id;
  }

  get userId(): string {
    return this.props.user_id;
  }

  get reactionType(): ForumPostReactionType {
    return this.props.reaction_type;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  changeReaction(reactionType: ForumPostReactionType): ForumPostReaction {
    return new ForumPostReaction({
      ...this.props,
      reaction_type: reactionType,
    });
  }

  snapshot(): ForumPostReactionSnapshotProps {
    return {
      id: this.props.id,
      post_id: this.props.post_id,
      user_id: this.props.user_id,
      reaction_type: this.props.reaction_type,
    };
  }

  toJSON(): ForumPostReactionProps {
    return { ...this.props };
  }
}
