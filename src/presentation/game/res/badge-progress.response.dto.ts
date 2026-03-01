import { ApiProperty } from "@nestjs/swagger";

export class BadgeProgressResponseDto {
  @ApiProperty({ description: "Progress ID" })
  id: string;

  @ApiProperty({ description: "User ID" })
  userId: string;

  @ApiProperty({ description: "Badge ID" })
  badgeId: string;

  @ApiProperty({ description: "Progress value" })
  progressValue: number;

  @ApiProperty({ description: "Completed" })
  completed: boolean;
}
