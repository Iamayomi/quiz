import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

export class AdminGetPaymentIssuesDto {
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
