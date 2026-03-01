import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { forumCategoriesTable } from "@/infrastructure/database/schema";

export type ForumCategory = InferSelectModel<typeof forumCategoriesTable>;
export type NewForumCategory = InferInsertModel<typeof forumCategoriesTable>;
