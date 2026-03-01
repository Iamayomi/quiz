import { ChallengeParticipantColumn, PgTableName } from "@/common";
import { pgTable, timestamp, uuid } from "drizzle-orm/pg-core";
import { challengesTable } from "./challenge.schema";
import { usersTable } from "../user/user.schema";

export const challengeParticipantsTable = pgTable(
  PgTableName.CHALLENGE_PARTICIPANTS,
  {
    id: uuid(ChallengeParticipantColumn.ID).primaryKey().defaultRandom(),

    challengeId: uuid(ChallengeParticipantColumn.CHALLENGE_ID)
      .notNull()
      .references(() => challengesTable.id, { onDelete: "cascade" }),

    userId: uuid(ChallengeParticipantColumn.USER_ID)
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),

    joinedAt: timestamp(ChallengeParticipantColumn.JOINED_AT, {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),

    createdAt: timestamp(ChallengeParticipantColumn.CREATED_AT, {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  }
);
