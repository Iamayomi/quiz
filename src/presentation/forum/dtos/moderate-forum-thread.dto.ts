import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsBoolean, IsNotEmpty, IsOptional, IsUUID } from "class-validator";

export class ModerateForumThreadDto {
  @ApiProperty({
    description: "Thread ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID()
  @IsNotEmpty()
  thread_id: string;

  @ApiPropertyOptional({
    description: "Lock or unlock thread",
    example: true,
  })
  @IsBoolean()
  @IsOptional()
  is_locked?: boolean;

  @ApiPropertyOptional({
    description: "Pin or unpin thread",
    example: true,
  })
  @IsBoolean()
  @IsOptional()
  is_pinned?: boolean;
}
