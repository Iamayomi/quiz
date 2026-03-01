import { ApiProperty } from "@nestjs/swagger";

export class TaskResponseDto {
  @ApiProperty({ description: "Task ID" })
  id: string;

  @ApiProperty({ description: "Title" })
  title: string;

  @ApiProperty({ description: "Task type" })
  taskType: string;

  @ApiProperty({ description: "XP reward" })
  xpReward: number;

  @ApiProperty({ description: "Is repeatable" })
  isRepeatable: boolean;

  @ApiProperty({ description: "Is active" })
  isActive: boolean;
}
