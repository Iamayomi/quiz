import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsEnum,
  IsNumber,
  IsObject,
  IsOptional,
  IsUUID,
  Min,
} from "class-validator";
import { ExamSessionStatus } from "@/common";

export class FinishExamSessionDto {
  @ApiProperty({
    description: "User ID",
    example: "123e4567-e89b-12d3-a456-426614174111",
  })
  @IsUUID()
  user_id: string;

  @ApiProperty({
    description: "Session ID",
    example: "123e4567-e89b-12d3-a456-426614174222",
  })
  @IsUUID()
  session_id: string;

  @ApiProperty({
    description: "Duration seconds",
    example: 120,
  })
  @IsNumber()
  @Min(0)
  duration_seconds: number;

  @ApiPropertyOptional({
    description: "Session score percentage",
    example: 85.5,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  score?: number;

  @ApiPropertyOptional({
    description: "Finish status",
    enum: ExamSessionStatus,
  })
  @IsOptional()
  @IsEnum(ExamSessionStatus)
  status?: ExamSessionStatus;

  @ApiPropertyOptional({
    description: "Progress object",
    example: { answered: 10, total: 10 },
  })
  @IsOptional()
  @IsObject()
  progress?: Record<string, any>;
}
