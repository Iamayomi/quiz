import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { forumPostsTable } from "@/infrastructure/database/schema";

export type ForumPost = InferSelectModel<typeof forumPostsTable>;
export type NewForumPost = InferInsertModel<typeof forumPostsTable>;
