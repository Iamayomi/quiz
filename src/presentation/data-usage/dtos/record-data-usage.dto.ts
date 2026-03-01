import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Min,
} from "class-validator";
import { DataUsageDirection, DataUsageFeature } from "@/common";

export class RecordDataUsageDto {
  @ApiProperty({
    description: "Device identifier",
    example: "device-uuid-or-hash",
  })
  @IsString()
  device_id: string;

  @ApiProperty({
    description: "Usage feature category",
    enum: DataUsageFeature,
  })
  @IsEnum(DataUsageFeature)
  feature: DataUsageFeature;

  @ApiProperty({
    description: "Usage direction",
    enum: DataUsageDirection,
  })
  @IsEnum(DataUsageDirection)
  direction: DataUsageDirection;

  @ApiProperty({
    description: "Bytes used",
    example: 1048576,
  })
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  bytes: number;

  @ApiPropertyOptional({
    description: "Event time (ISO string)",
    example: "2026-02-06T10:00:00Z",
  })
  @IsOptional()
  @IsString()
  occurred_at?: string;

  @ApiPropertyOptional({
    description: "Optional metadata",
    example: { content_id: "abc123" },
  })
  @IsOptional()
  @IsObject()
  meta?: Record<string, any>;
}
