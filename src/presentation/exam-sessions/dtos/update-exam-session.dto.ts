import { ExamSessionStatus } from "@/common";
import { ApiPropertyOptional, ApiProperty } from "@nestjs/swagger";
import {
  IsNumber,
  IsObject,
  IsOptional,
  IsUUID,
  Min,
  IsEnum,
  IsString,
} from "class-validator";

export class UpdateExamSessionDto {
  @ApiProperty({
    description: "User ID",
    example: "123e4567-e89b-12d3-a456-426614174111",
  })
  @IsUUID()
  user_id: string;

  @ApiPropertyOptional({
    description: "Session status",
    enum: ExamSessionStatus,
  })
  @IsOptional()
  @IsEnum(ExamSessionStatus)
  status?: ExamSessionStatus;

  @ApiPropertyOptional({
    description: "Session score percentage",
    example: 85.5,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  score?: number;

  @ApiPropertyOptional({
    description: "Finished at (ISO date)",
    example: "2025-01-01T12:00:00Z",
  })
  @IsOptional()
  @IsString()
  finished_at?: string;

  @ApiProperty({
    description: "Session ID",
    example: "123e4567-e89b-12d3-a456-426614174222",
  })
  @IsUUID()
  session_id: string;

  @ApiPropertyOptional({
    description: "Progress object",
    example: { answered: 5, total: 10 },
  })
  @IsOptional()
  @IsObject()
  progress?: Record<string, any>;

  @ApiPropertyOptional({
    description: "Duration seconds",
    example: 120,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  duration_seconds?: number;
}
