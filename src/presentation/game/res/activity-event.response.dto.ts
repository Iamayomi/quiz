import { ApiProperty } from "@nestjs/swagger";

export class ActivityEventResponseDto {
  @ApiProperty({ description: "Event ID" })
  id: string;

  @ApiProperty({ description: "User ID" })
  userId: string;

  @ApiProperty({ description: "Event type" })
  eventType: string;

  @ApiProperty({ description: "Metadata" })
  metadata: Record<string, any>;

  @ApiProperty({ type: String, format: "date-time" })
  createdAt: Date;
}
