import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBoolean,
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from "class-validator";

export class AdminUpdateChallengeDto {
  @ApiProperty({ description: "Challenge ID" })
  @IsUUID()
  challenge_id: string;

  @ApiPropertyOptional({ description: "Challenge title" })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ description: "Challenge description" })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: "Start date", example: "2026-02-01" })
  @IsOptional()
  @IsDateString()
  start_date?: string;

  @ApiPropertyOptional({ description: "End date", example: "2026-02-28" })
  @IsOptional()
  @IsDateString()
  end_date?: string;

  @ApiPropertyOptional({ description: "XP multiplier", example: 1.5 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  xp_multiplier?: number;

  @ApiPropertyOptional({ description: "Badge ID" })
  @IsOptional()
  @IsUUID()
  badge_id?: string;

  @ApiPropertyOptional({ description: "Is active" })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
