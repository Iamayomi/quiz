import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsDateString, IsOptional } from "class-validator";

export class RecordStreakActivityDto {
  @ApiPropertyOptional({ description: "Activity date", example: "2026-02-10" })
  @IsOptional()
  @IsDateString()
  activity_date?: string;
}
