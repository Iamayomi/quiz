import { ApiProperty } from "@nestjs/swagger";
import { LeaderboardEntryResponseDto } from "./leaderboard-entry.response.dto";
import { LeaderboardResponseDto } from "./leaderboard.response.dto";

export class LeaderboardDetailResponseDto {
  @ApiProperty({ type: LeaderboardResponseDto })
  leaderboard: LeaderboardResponseDto;

  @ApiProperty({ type: [LeaderboardEntryResponseDto] })
  entries: LeaderboardEntryResponseDto[];
}
