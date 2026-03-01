import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsEnum,
  IsInt,
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from "class-validator";
import { ExamType, ExamStatus } from "@/common";

export class ScheduleExamDto {
  @ApiProperty({
    example: "JAMB Mock Test – Mathematics",
    description: "Human-readable exam title",
  })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiPropertyOptional({
    example: "Mock examination for JAMB mathematics preparation",
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    enum: ExamType,
    example: ExamType.MOCK,
  })
  @IsEnum(ExamType)
  exam_type!: ExamType;

  @ApiProperty({
    example: "Mathematics",
    description: "Subject name",
  })
  @IsString()
  @IsNotEmpty()
  subject!: string;

  @ApiProperty({
    example: 50,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  total_questions!: number;

  @ApiProperty({
    example: 60,
    description: "Duration in minutes",
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  duration_minutes!: number;

  @ApiPropertyOptional({
    enum: ExamStatus,
    example: ExamStatus.DRAFT,
    description: "Defaults to DRAFT if not provided",
  })
  @IsEnum(ExamStatus)
  @IsOptional()
  status?: ExamStatus;

  @ApiPropertyOptional({
    example: "2026-02-01T09:00:00Z",
    description: "ISO-8601 UTC timestamp. Required when status is SCHEDULED",
  })
  @IsOptional()
  @IsISO8601({ strict: true })
  release_date?: string;
}
