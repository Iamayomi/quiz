import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  ValidateNested,
} from "class-validator";
import { AppearanceFontSize, AppearanceTheme } from "@/common";

export class AppearanceDisplayOptionsDto {
  @ApiPropertyOptional({
    description: "Show subject icons",
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  show_subject_icons?: boolean;

  @ApiPropertyOptional({
    description: "Show progress charts",
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  show_progress_charts?: boolean;

  @ApiPropertyOptional({
    description: "Show notification badges",
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  show_notifications_badges?: boolean;
}

export class AppearanceSettingsDto {
  @ApiPropertyOptional({
    description: "Theme preference",
    enum: AppearanceTheme,
    example: AppearanceTheme.LIGHT,
  })
  @IsOptional()
  @IsEnum(AppearanceTheme)
  theme?: AppearanceTheme;

  @ApiPropertyOptional({
    description: "Font size preference",
    enum: AppearanceFontSize,
    example: AppearanceFontSize.MEDIUM,
  })
  @IsOptional()
  @IsEnum(AppearanceFontSize)
  fontSize?: AppearanceFontSize;

  @ApiPropertyOptional({
    description: "Color scheme preference",
    example: "blue",
  })
  @IsOptional()
  @IsString()
  colorScheme?: string;

  @ApiPropertyOptional({
    description: "Display options for UI elements",
    type: AppearanceDisplayOptionsDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => AppearanceDisplayOptionsDto)
  display_options?: AppearanceDisplayOptionsDto;
}
