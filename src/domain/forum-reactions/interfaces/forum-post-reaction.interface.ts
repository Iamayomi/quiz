import { ForumPostReactionType } from "@/common";

export interface ForumPostReactionSnapshotProps {
  id?: string;
  post_id: string;
  user_id: string;
  reaction_type: ForumPostReactionType;
}

export interface ForumPostReactionProps extends ForumPostReactionSnapshotProps {
  created_at?: Date;
}

export interface ForumPostReactionResponse {
  id: string;
  post_id: string;
  user_id: string;
  reaction_type: string;
  created_at: Date;
}
