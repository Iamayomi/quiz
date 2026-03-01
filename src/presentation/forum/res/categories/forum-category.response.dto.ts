import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class ForumCategoryResponseDto {
  @ApiProperty({
    description: "Category ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  id: string;

  @ApiProperty({ description: "Category name", example: "General Discussion" })
  name: string;

  @ApiPropertyOptional({
    description: "Category description",
    example: "Talk about anything related to exams",
    nullable: true,
  })
  description?: string | null;

  @ApiProperty({ description: "Category slug", example: "general" })
  slug: string;

  @ApiProperty({ type: String, format: "date-time" })
  createdAt: Date;
}
