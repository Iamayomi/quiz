import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsUUID } from "class-validator";

export class AdminGetTaskDto {
  @ApiProperty({ description: "Task ID" })
  @IsUUID()
  @IsNotEmpty()
  task_id: string;
}
