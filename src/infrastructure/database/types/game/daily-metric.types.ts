import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { dailyMetricsTable } from "@/infrastructure/database/schema";

export type DailyMetric = InferSelectModel<typeof dailyMetricsTable>;
export type NewDailyMetric = InferInsertModel<typeof dailyMetricsTable>;
