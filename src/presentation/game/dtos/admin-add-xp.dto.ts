import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsEnum, IsInt, IsNotEmpty, IsUUID, Min } from "class-validator";
import { XpSourceType } from "@/common";

export class AdminAddXpDto {
  @ApiProperty({ description: "User ID" })
  @IsUUID()
  @IsNotEmpty()
  user_id: string;

  @ApiProperty({ enum: XpSourceType, description: "XP source type" })
  @IsEnum(XpSourceType)
  source_type: XpSourceType;

  @ApiProperty({ description: "Source ID" })
  @IsUUID()
  @IsNotEmpty()
  source_id: string;

  @ApiProperty({ description: "XP amount", example: 100 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  xp_amount: number;
}
