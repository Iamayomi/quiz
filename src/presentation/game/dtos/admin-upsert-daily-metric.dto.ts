import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDateString, IsNumber, IsOptional, Min } from "class-validator";

export class AdminUpsertDailyMetricDto {
  @ApiProperty({ description: "Date", example: "2026-02-10" })
  @IsDateString()
  date: string;

  @ApiPropertyOptional({ description: "Active users" })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  active_users?: number;

  @ApiPropertyOptional({ description: "XP distributed" })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  xp_distributed?: number;

  @ApiPropertyOptional({ description: "Badges awarded" })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  badges_awarded?: number;

  @ApiPropertyOptional({ description: "Engagement rate", example: 42.5 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  engagement_rate?: number;
}
