import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { dataUsageEventsTable } from "@/infrastructure/database/schema";

export type DataUsageEvent = InferSelectModel<typeof dataUsageEventsTable>;
export type NewDataUsageEvent = InferInsertModel<typeof dataUsageEventsTable>;
