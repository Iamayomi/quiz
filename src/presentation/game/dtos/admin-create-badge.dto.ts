import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Min,
} from "class-validator";
import { BadgeConditionType, BadgeRarity } from "@/common";

export class AdminCreateBadgeDto {
  @ApiProperty({ description: "Badge name", example: "Daily Streak" })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ description: "Badge description" })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: "Icon URL" })
  @IsOptional()
  @IsUrl()
  icon_url?: string;

  @ApiProperty({ enum: BadgeRarity, description: "Badge rarity" })
  @IsEnum(BadgeRarity)
  rarity: BadgeRarity;

  @ApiProperty({ enum: BadgeConditionType, description: "Condition type" })
  @IsEnum(BadgeConditionType)
  condition_type: BadgeConditionType;

  @ApiProperty({ description: "Condition value", example: 7 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  condition_value: number;
}
