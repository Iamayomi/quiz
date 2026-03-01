import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { forumCommentReactionsTable } from "@/infrastructure/database/schema";

export type ForumCommentReaction = InferSelectModel<typeof forumCommentReactionsTable>;
export type NewForumCommentReaction = InferInsertModel<typeof forumCommentReactionsTable>;
