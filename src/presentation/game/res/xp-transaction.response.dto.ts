import { ApiProperty } from "@nestjs/swagger";

export class XpTransactionResponseDto {
  @ApiProperty({ description: "Transaction ID" })
  id: string;

  @ApiProperty({ description: "User ID" })
  userId: string;

  @ApiProperty({ description: "Source type" })
  sourceType: string;

  @ApiProperty({ description: "Source ID" })
  sourceId: string;

  @ApiProperty({ description: "XP amount", example: 50 })
  xpAmount: number;

  @ApiProperty({ type: String, format: "date-time" })
  createdAt: Date;
}
