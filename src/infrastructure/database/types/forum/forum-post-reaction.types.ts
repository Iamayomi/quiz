import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { forumPostReactionsTable } from "@/infrastructure/database/schema";

export type ForumPostReaction = InferSelectModel<
  typeof forumPostReactionsTable
>;
export type NewForumPostReaction = InferInsertModel<
  typeof forumPostReactionsTable
>;
