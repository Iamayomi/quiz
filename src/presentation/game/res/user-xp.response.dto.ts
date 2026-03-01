import { ApiProperty } from "@nestjs/swagger";

export class UserXpResponseDto {
  @ApiProperty({ description: "User XP record ID" })
  id: string;

  @ApiProperty({ description: "User ID" })
  userId: string;

  @ApiProperty({ description: "Total XP", example: 1200 })
  totalXp: number;

  @ApiProperty({ description: "Current level", example: 12 })
  level: number;

  @ApiProperty({ type: String, format: "date-time" })
  updatedAt: Date;
}
