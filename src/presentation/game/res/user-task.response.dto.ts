import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class UserTaskResponseDto {
  @ApiProperty({ description: "User task ID" })
  id: string;

  @ApiProperty({ description: "User ID" })
  userId: string;

  @ApiProperty({ description: "Task ID" })
  taskId: string;

  @ApiProperty({ description: "Completed" })
  completed: boolean;

  @ApiPropertyOptional({ type: String, format: "date-time" })
  completedAt?: Date | null;
}
