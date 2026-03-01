import { ForumCommentReactionType } from "@/common";

export interface ForumCommentReactionSnapshotProps {
  id?: string;
  comment_id: string;
  user_id: string;
  reaction_type: ForumCommentReactionType;
}

export interface ForumCommentReactionProps extends ForumCommentReactionSnapshotProps {
  created_at?: Date;
}

export interface ForumCommentReactionResponse {
  id: string;
  comment_id: string;
  user_id: string;
  reaction_type: string;
  created_at: Date;
}
