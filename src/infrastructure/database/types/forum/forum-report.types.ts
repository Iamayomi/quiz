import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { forumReportsTable } from "@/infrastructure/database/schema";

export type ForumReport = InferSelectModel<typeof forumReportsTable>;
export type NewForumReport = InferInsertModel<typeof forumReportsTable>;
