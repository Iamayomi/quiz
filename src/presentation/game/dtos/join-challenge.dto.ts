import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsUUID } from "class-validator";

export class JoinChallengeDto {
  @ApiProperty({ description: "Challenge ID" })
  @IsUUID()
  @IsNotEmpty()
  challenge_id: string;
}
