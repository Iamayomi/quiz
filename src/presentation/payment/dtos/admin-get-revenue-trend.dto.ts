import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsOptional, IsString } from "class-validator";

export enum RevenueTrendInterval {
  DAILY = "daily",
  WEEKLY = "weekly",
  MONTHLY = "monthly",
  ALL = "all",
}

export class AdminGetRevenueTrendDto {
  @ApiPropertyOptional({
    enum: RevenueTrendInterval,
    description: "Aggregation interval",
    example: RevenueTrendInterval.DAILY,
  })
  @IsOptional()
  @IsEnum(RevenueTrendInterval)
  interval?: RevenueTrendInterval = RevenueTrendInterval.ALL;

  @ApiPropertyOptional({
    description: "Start date (YYYY-MM-DD)",
    example: "2025-01-01",
  })
  @IsOptional()
  @IsString()
  from?: string;

  @ApiPropertyOptional({
    description: "End date (YYYY-MM-DD)",
    example: "2025-01-31",
  })
  @IsOptional()
  @IsString()
  to?: string;
}
