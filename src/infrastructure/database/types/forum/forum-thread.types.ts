import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { forumThreadsTable } from "@/infrastructure/database/schema";

export type ForumThread = InferSelectModel<typeof forumThreadsTable>;
export type NewForumThread = InferInsertModel<typeof forumThreadsTable>;
