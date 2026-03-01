import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBoolean,
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from "class-validator";

export class AdminCreateChallengeDto {
  @ApiProperty({ description: "Challenge title" })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ description: "Challenge description" })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: "Start date", example: "2026-02-01" })
  @IsDateString()
  start_date: string;

  @ApiProperty({ description: "End date", example: "2026-02-28" })
  @IsDateString()
  end_date: string;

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
