import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { forumThreadViewsTable } from "@/infrastructure/database/schema";

export type ForumThreadView = InferSelectModel<typeof forumThreadViewsTable>;
export type NewForumThreadView = InferInsertModel<typeof forumThreadViewsTable>;
