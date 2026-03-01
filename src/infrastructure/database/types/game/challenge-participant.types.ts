import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { challengeParticipantsTable } from "@/infrastructure/database/schema";

export type ChallengeParticipant = InferSelectModel<typeof challengeParticipantsTable>;
export type NewChallengeParticipant = InferInsertModel<typeof challengeParticipantsTable>;
