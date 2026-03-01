import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class BadgeResponseDto {
  @ApiProperty({ description: "Badge ID" })
  id: string;

  @ApiProperty({ description: "Badge name" })
  name: string;

  @ApiPropertyOptional({ description: "Description" })
  description?: string | null;

  @ApiPropertyOptional({ description: "Icon URL" })
  iconUrl?: string | null;

  @ApiProperty({ description: "Rarity" })
  rarity: string;

  @ApiProperty({ description: "Condition type" })
  conditionType: string;

  @ApiProperty({ description: "Condition value" })
  conditionValue: number;

  @ApiProperty({ description: "Is active" })
  isActive: boolean;
}
