import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { forumBookmarksTable } from "@/infrastructure/database/schema";

export type ForumBookmark = InferSelectModel<typeof forumBookmarksTable>;
export type NewForumBookmark = InferInsertModel<typeof forumBookmarksTable>;
