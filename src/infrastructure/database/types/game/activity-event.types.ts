import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { activityEventsTable } from "@/infrastructure/database/schema";

export type ActivityEvent = InferSelectModel<typeof activityEventsTable>;
export type NewActivityEvent = InferInsertModel<typeof activityEventsTable>;
