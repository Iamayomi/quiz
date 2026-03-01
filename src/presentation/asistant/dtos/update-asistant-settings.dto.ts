import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsBoolean, IsNumber, IsOptional, Max, Min } from "class-validator";

export class UpdateAsistantSettingsDto {
  @ApiPropertyOptional({
    description: "Enable auto-learning from verified answers",
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  auto_learn?: boolean;

  @ApiPropertyOptional({
    description: "Enable feedback collection",
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  collect_feedback?: boolean;

  @ApiPropertyOptional({
    description: "Minimum confidence threshold (0-100)",
    example: 85,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100)
  confidence_threshold?: number;
}
