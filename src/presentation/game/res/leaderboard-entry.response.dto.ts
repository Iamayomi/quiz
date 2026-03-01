import { ApiProperty } from "@nestjs/swagger";

export class LeaderboardEntryResponseDto {
  @ApiProperty({ description: "Entry ID" })
  id: string;

  @ApiProperty({ description: "Leaderboard ID" })
  leaderboardId: string;

  @ApiProperty({ description: "User ID" })
  userId: string;

  @ApiProperty({ description: "Rank" })
  rank: number;

  @ApiProperty({ description: "XP" })
  xp: number;
}
