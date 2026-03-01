import { ApiProperty } from "@nestjs/swagger";

export class DailyMetricResponseDto {
  @ApiProperty({ description: "Metric ID" })
  id: string;

  @ApiProperty({ description: "Date", example: "2026-02-10" })
  date: string;

  @ApiProperty({ description: "Active users" })
  activeUsers: number;

  @ApiProperty({ description: "XP distributed" })
  xpDistributed: number;

  @ApiProperty({ description: "Badges awarded" })
  badgesAwarded: number;

  @ApiProperty({ description: "Engagement rate" })
  engagementRate: number;
}
