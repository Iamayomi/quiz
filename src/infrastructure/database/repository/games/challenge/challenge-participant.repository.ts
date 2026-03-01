import { Inject, Injectable } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import { and, eq } from "drizzle-orm";
import { BaseRepository } from "@/infrastructure/database/base";
import { challengeParticipantsTable } from "@/infrastructure/database/schema";
import {
  ChallengeParticipant as ChallengeParticipantRow,
  NewChallengeParticipant,
} from "@/infrastructure/database/types";
import { ChallengeParticipant as ChallengeParticipantEntity } from "@/domain/game-challenges/entities/challenge-participant.entity";
import { ChallengeParticipantProps } from "@/domain/game-challenges/interfaces";
import { DrizzleDb } from "@/infrastructure/database/database.types";

@Injectable()
export class ChallengeParticipantRepository extends BaseRepository<
  typeof challengeParticipantsTable,
  ChallengeParticipantRow,
  NewChallengeParticipant
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, challengeParticipantsTable);
  }

  private toEntity(
    row: ChallengeParticipantRow | null
  ): ChallengeParticipantEntity | null {
    if (!row) return null;
    const props: ChallengeParticipantProps = {
      id: row.id,
      challenge_id: row.challengeId,
      user_id: row.userId,
      joined_at: row.joinedAt,
      created_at: row.createdAt,
    };
    return ChallengeParticipantEntity.fromPersistence(props);
  }

  private toUpdatePayload(
    patch: Partial<ChallengeParticipantProps>
  ): Partial<NewChallengeParticipant> {
    const update: Partial<NewChallengeParticipant> = {};
    if (patch.challenge_id !== undefined)
      update.challengeId = patch.challenge_id;
    if (patch.user_id !== undefined) update.userId = patch.user_id;
    if (patch.joined_at !== undefined) update.joinedAt = patch.joined_at;
    return update;
  }

  async findById(
    id: string | number
  ): Promise<ChallengeParticipantEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async findByUserId(userId: string): Promise<ChallengeParticipantEntity[]> {
    const rows = await super.findMany(
      eq(challengeParticipantsTable.userId, userId),
      {
        orderBy: [{ column: "joinedAt", direction: "desc" }],
      }
    );
    return rows.map(row => this.toEntity(row)!);
  }

  async findByUserAndChallenge(
    userId: string,
    challengeId: string
  ): Promise<ChallengeParticipantEntity | null> {
    const row = await super.findOne(
      and(
        eq(challengeParticipantsTable.userId, userId),
        eq(challengeParticipantsTable.challengeId, challengeId)
      )
    );
    return this.toEntity(row);
  }

  async createEntity(
    entity: ChallengeParticipantEntity
  ): Promise<ChallengeParticipantEntity> {
    const row = await super.create({
      challengeId: entity.challengeId,
      userId: entity.userId,
      joinedAt: entity.joinedAt ?? new Date(),
    });
    return this.toEntity(row)!;
  }

  async updateById(
    id: string | number,
    patch: Partial<ChallengeParticipantProps>
  ): Promise<ChallengeParticipantEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }
}
