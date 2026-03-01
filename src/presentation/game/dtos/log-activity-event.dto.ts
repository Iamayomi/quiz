import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsObject, IsOptional } from "class-validator";
import { ActivityEventType } from "@/common";

export class LogActivityEventDto {
  @ApiProperty({ enum: ActivityEventType, description: "Event type" })
  @IsEnum(ActivityEventType)
  event_type: ActivityEventType;

  @ApiPropertyOptional({ description: "Event metadata" })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}
