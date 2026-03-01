import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class ChallengeResponseDto {
  @ApiProperty({ description: "Challenge ID" })
  id: string;

  @ApiProperty({ description: "Title" })
  title: string;

  @ApiPropertyOptional({ description: "Description" })
  description?: string | null;

  @ApiProperty({ description: "Start date" })
  startDate: string;

  @ApiProperty({ description: "End date" })
  endDate: string;

  @ApiProperty({ description: "XP multiplier" })
  xpMultiplier: number;

  @ApiPropertyOptional({ description: "Badge ID" })
  badgeId?: string | null;

  @ApiProperty({ description: "Is active" })
  isActive: boolean;
}
