import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

export class AdminNotificationAnalyticsDto {
  @ApiPropertyOptional({
    description: "From date (ISO 8601)",
    example: "2025-01-01",
  })
  @IsOptional()
  @IsString()
  from?: string;

  @ApiPropertyOptional({
    description: "To date (ISO 8601)",
    example: "2025-12-31",
  })
  @IsOptional()
  @IsString()
  to?: string;

  @ApiPropertyOptional({
    description: "Filter by event key",
    example: "auth.password_reset",
  })
  @IsOptional()
  @IsString()
  event_key?: string;
}
