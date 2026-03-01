import { Inject, Injectable } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import { eq, sql } from "drizzle-orm";
import { LeaderboardPeriod } from "@/common";
import { BaseRepository } from "@/infrastructure/database/base";
import {
  leaderboardEntriesTable,
  leaderboardsTable,
} from "@/infrastructure/database/schema";
import {
  Leaderboard as LeaderboardRow,
  LeaderboardEntry as LeaderboardEntryRow,
  NewLeaderboard,
} from "@/infrastructure/database/types";
import { Leaderboard as LeaderboardEntity } from "@/domain/game-leaderboard/entities/leaderboard.entity";
import { LeaderboardEntry as LeaderboardEntryEntity } from "@/domain/game-leaderboard/entities/leaderboard-entry.entity";
import {
  LeaderboardProps,
  LeaderboardEntryProps,
} from "@/domain/game-leaderboard/interfaces";
import type { DrizzleDb } from "@/infrastructure/database/database.types";

@Injectable()
export class LeaderboardRepository extends BaseRepository<
  typeof leaderboardsTable,
  LeaderboardRow,
  NewLeaderboard
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, leaderboardsTable);
  }

  private toEntity(row: LeaderboardRow | null): LeaderboardEntity | null {
    if (!row) return null;
    const props: LeaderboardProps = {
      id: row.id,
      period: row.period,
      generated_at: row.generatedAt,
      created_at: row.createdAt,
    };
    return LeaderboardEntity.fromPersistence(props);
  }

  private toEntryEntity(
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

  async findLatestByPeriod(
    period: LeaderboardPeriod
  ): Promise<LeaderboardEntity | null> {
    const [row] = await super.findMany(eq(leaderboardsTable.period, period), {
      orderBy: [{ column: "generatedAt", direction: "desc" }],
      limit: 1,
    });
    return this.toEntity(row ?? null);
  }

  async generateLeaderboard(period: LeaderboardPeriod, limit = 50) {
    const range = this.getPeriodRange(period);

    return this.transaction(async tx => {
      const where = range
        ? sql`WHERE created_at >= ${range.start} AND created_at < ${range.end}`
        : sql``;

      const result = await tx.execute(sql`
        SELECT user_id, SUM(xp_amount)::int AS xp
        FROM "xp_transactions"
        ${where}
        GROUP BY user_id
        ORDER BY xp DESC, user_id ASC
        LIMIT ${limit}
      `);

      const leaderboardRows = await tx
        .insert(leaderboardsTable)
        .values({ period, generatedAt: new Date() })
        .returning();

      const leaderboard = leaderboardRows[0];

      const entries = result.rows.map((row, index) => ({
        leaderboardId: leaderboard.id,
        userId: String((row as any).user_id),
        rank: index + 1,
        xp: Number((row as any).xp ?? 0),
      }));

      const entryRows =
        entries.length > 0
          ? await tx
              .insert(leaderboardEntriesTable)
              .values(entries)
              .returning()
          : [];

      return {
        leaderboard: this.toEntity(leaderboard)!,
        entries: entryRows.map(row => this.toEntryEntity(row)!),
      };
    });
  }

  private getPeriodRange(period: LeaderboardPeriod) {
    const now = new Date();
    const start = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    );

    if (period === LeaderboardPeriod.DAILY) {
      const end = new Date(start);
      end.setUTCDate(end.getUTCDate() + 1);
      return { start, end };
    }

    if (period === LeaderboardPeriod.WEEKLY) {
      const day = start.getUTCDay();
      const diff = day === 0 ? 6 : day - 1;
      start.setUTCDate(start.getUTCDate() - diff);
      const end = new Date(start);
      end.setUTCDate(end.getUTCDate() + 7);
      return { start, end };
    }

    if (period === LeaderboardPeriod.MONTHLY) {
      const monthStart = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)
      );
      const monthEnd = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)
      );
      return { start: monthStart, end: monthEnd };
    }

    return null;
  }
}
