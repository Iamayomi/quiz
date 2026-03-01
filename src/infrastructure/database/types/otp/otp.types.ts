import { InferSelectModel, InferInsertModel } from "drizzle-orm";
import { otpCodesTable } from "@/infrastructure/database/schema";

export type Otp = InferSelectModel<typeof otpCodesTable>;
export type NewOtp = InferInsertModel<typeof otpCodesTable>;
