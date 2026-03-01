import { ApiProperty } from "@nestjs/swagger";
import { ForumTopContributorResponseDto } from "../top-contributors/forum-top-contributor.response.dto";

export class ForumStatsResponseDto {
  @ApiProperty({ description: "Total posts", example: 120 })
  total_posts: number;

  @ApiProperty({ description: "Active authors today", example: 15 })
  active_today: number;

  @ApiProperty({ description: "Open reports", example: 3 })
  reports: number;

  @ApiProperty({ type: [ForumTopContributorResponseDto] })
  top_contributors: ForumTopContributorResponseDto[];

  @ApiProperty({ description: "Total contributions (likes)", example: 45 })
  total_contributions: number;

  @ApiProperty({ description: "Total categories", example: 8 })
  total_categories: number;
}
