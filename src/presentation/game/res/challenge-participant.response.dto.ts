import { ApiProperty } from "@nestjs/swagger";

export class ChallengeParticipantResponseDto {
  @ApiProperty({ description: "Participant ID" })
  id: string;

  @ApiProperty({ description: "Challenge ID" })
  challengeId: string;

  @ApiProperty({ description: "User ID" })
  userId: string;

  @ApiProperty({ type: String, format: "date-time" })
  joinedAt: Date;
}
