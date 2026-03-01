import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Min,
} from "class-validator";
import { BadgeConditionType, BadgeRarity } from "@/common";

export class AdminUpdateBadgeDto {
  @ApiProperty({ description: "Badge ID" })
  @IsUUID()
  badge_id: string;

  @ApiPropertyOptional({ description: "Badge name" })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: "Badge description" })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: "Icon URL" })
  @IsOptional()
  @IsUrl()
  icon_url?: string;

  @ApiPropertyOptional({ enum: BadgeRarity, description: "Badge rarity" })
  @IsOptional()
  @IsEnum(BadgeRarity)
  rarity?: BadgeRarity;

  @ApiPropertyOptional({
    enum: BadgeConditionType,
    description: "Condition type",
  })
  @IsOptional()
  @IsEnum(BadgeConditionType)
  condition_type?: BadgeConditionType;

  @ApiPropertyOptional({ description: "Condition value", example: 7 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  condition_value?: number;

  @ApiPropertyOptional({ description: "Is active" })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
