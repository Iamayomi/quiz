import { Inject, Injectable } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import { eq } from "drizzle-orm";
import { BaseRepository } from "@/infrastructure/database/base";
import { leaderboardEntriesTable } from "@/infrastructure/database/schema";
import {
  LeaderboardEntry as LeaderboardEntryRow,
  NewLeaderboardEntry,
} from "@/infrastructure/database/types";
import { LeaderboardEntry as LeaderboardEntryEntity } from "@/domain/game-leaderboard/entities/leaderboard-entry.entity";
import { LeaderboardEntryProps } from "@/domain/game-leaderboard/interfaces";
import { DrizzleDb } from "@/infrastructure/database/database.types";

@Injectable()
export class LeaderboardEntryRepository extends BaseRepository<
  typeof leaderboardEntriesTable,
  LeaderboardEntryRow,
  NewLeaderboardEntry
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, leaderboardEntriesTable);
  }

  private toEntity(
    row: LeaderboardEntryRow | null
  ): LeaderboardEntryEntity | null {
    if (!row) return null;
    const props: LeaderboardEntryProps = {
      id: row.id,
      leaderboard_id: row.leaderboardId,
      user_id: row.userId,
      rank: row.rank,
      xp: row.xp,
      created_at: row.createdAt,
    };
    return LeaderboardEntryEntity.fromPersistence(props);
  }

  async findById(id: string | number): Promise<LeaderboardEntryEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async findByLeaderboardId(
    leaderboardId: string
  ): Promise<LeaderboardEntryEntity[]> {
    const rows = await super.findMany(
      eq(leaderboardEntriesTable.leaderboardId, leaderboardId),
      {
        orderBy: [{ column: "rank", direction: "asc" }],
      }
    );
    return rows.map(row => this.toEntity(row)!);
  }
}
