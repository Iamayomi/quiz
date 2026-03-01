import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { examSessionsTable } from "@/infrastructure/database/schema";

export type ExamSession = Omit<
  InferSelectModel<typeof examSessionsTable>,
  "score"
> & {
  score: number | null;
};

export type NewExamSession = InferInsertModel<typeof examSessionsTable>;
