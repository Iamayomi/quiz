import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsUUID } from "class-validator";

export class GetForumThreadDto {
  @ApiProperty({
    description: "Thread ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID()
  @IsNotEmpty()
  thread_id: string;

  @ApiProperty({
    description: "Viewer's user ID (optional)",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID()
  viewer_id?: string;

  @ApiProperty({
    description: "Viewer's IP address (optional)",
    example: "192.168.1.1",
  })
  ip_address?: string;
}
