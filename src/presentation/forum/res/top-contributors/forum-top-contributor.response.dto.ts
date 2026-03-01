import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class ForumTopContributorResponseDto {
  @ApiProperty({
    description: "User ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  user_id: string;

  @ApiPropertyOptional({ description: "Full name", nullable: true })
  full_name?: string | null;

  @ApiPropertyOptional({ description: "Username", nullable: true })
  username?: string | null;

  @ApiProperty({ description: "Helpful posts count", example: 10 })
  helpful_posts_count: number;
}
