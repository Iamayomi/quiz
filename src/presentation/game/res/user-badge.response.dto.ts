import { ApiProperty } from "@nestjs/swagger";

export class UserBadgeResponseDto {
  @ApiProperty({ description: "User badge ID" })
  id: string;

  @ApiProperty({ description: "User ID" })
  userId: string;

  @ApiProperty({ description: "Badge ID" })
  badgeId: string;

  @ApiProperty({ type: String, format: "date-time" })
  earnedAt: Date;
}
