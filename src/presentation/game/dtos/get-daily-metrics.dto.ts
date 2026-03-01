import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsDateString, IsOptional } from "class-validator";

export class GetDailyMetricsDto {
  @ApiPropertyOptional({ description: "From date", example: "2026-02-01" })
  @IsOptional()
  @IsDateString()
  from_date?: string;

  @ApiPropertyOptional({ description: "To date", example: "2026-02-10" })
  @IsOptional()
  @IsDateString()
  to_date?: string;
}
