import { InferSelectModel, InferInsertModel } from "drizzle-orm";
import { questionsTable } from "@/infrastructure/database/schema";
import { QuestionOption } from "./question-option.types";

export type Question = InferSelectModel<typeof questionsTable>;
export type NewQuestion = InferInsertModel<typeof questionsTable>;

export interface QuestionWithOptions extends Question {
  options?: QuestionOption[];
}

export interface QuestionContent {
  text: string;
  images?: string[];
  answer?: string | string[] | boolean | number;
  explanation?: string;
  hint?: string;
}

export interface QuestionMeta {
  tags?: string[];
  time_estimate?: number;
  attachments?: string[];
  hints?: string[];
  [key: string]: any;
}
