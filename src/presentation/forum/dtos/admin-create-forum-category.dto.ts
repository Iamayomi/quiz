import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class AdminCreateForumCategoryDto {
  @ApiProperty({
    description: "Category name",
    example: "General Discussion",
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({
    description: "Category description",
    example: "Open discussion for all topics",
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({
    description: "Category slug (optional)",
    example: "general-discussion",
  })
  @IsString()
  @IsOptional()
  slug?: string;
}
