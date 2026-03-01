import { ApiProperty } from "@nestjs/swagger";

export class LeaderboardResponseDto {
  @ApiProperty({ description: "Leaderboard ID" })
  id: string;

  @ApiProperty({ description: "Period" })
  period: string;

  @ApiProperty({ type: String, format: "date-time" })
  generatedAt: Date;
}
