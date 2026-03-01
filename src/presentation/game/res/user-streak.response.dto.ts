import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class UserStreakResponseDto {
  @ApiProperty({ description: "Streak ID" })
  id: string;

  @ApiProperty({ description: "User ID" })
  userId: string;

  @ApiProperty({ description: "Current streak", example: 5 })
  currentStreak: number;

  @ApiProperty({ description: "Longest streak", example: 12 })
  longestStreak: number;

  @ApiPropertyOptional({ description: "Last activity date", example: "2026-02-10" })
  lastActivityDate?: string;

  @ApiProperty({ description: "Is active" })
  isActive: boolean;
}
