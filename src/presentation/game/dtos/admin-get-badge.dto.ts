import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsUUID } from "class-validator";

export class AdminGetBadgeDto {
  @ApiProperty({ description: "Badge ID" })
  @IsUUID()
  @IsNotEmpty()
  badge_id: string;
}
