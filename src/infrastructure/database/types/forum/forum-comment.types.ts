import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { forumCommentsTable } from "@/infrastructure/database/schema";

export type ForumComment = InferSelectModel<typeof forumCommentsTable>;
export type NewForumComment = InferInsertModel<typeof forumCommentsTable>;
