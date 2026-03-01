import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsOptional } from "class-validator";
import { LeaderboardPeriod } from "@/common";

export class GetLeaderboardDto {
  @ApiPropertyOptional({ enum: LeaderboardPeriod, description: "Period" })
  @IsOptional()
  @IsEnum(LeaderboardPeriod)
  period?: LeaderboardPeriod;
}
