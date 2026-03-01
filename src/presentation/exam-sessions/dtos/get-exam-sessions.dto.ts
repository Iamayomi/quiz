import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsUUID,
  Max,
  Min,
} from "class-validator";
import { ExamSessionStatus } from "@/common";

export class GetExamSessionsDto {
  @ApiPropertyOptional({
    description: "Page number",
    example: 1,
    default: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    description: "Number of records per page",
    example: 10,
    default: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @ApiPropertyOptional({
    description: "Filter by exam ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsOptional()
  @IsUUID()
  exam_id?: string;

  @ApiProperty({
    description: "Filter by user ID",
    example: "123e4567-e89b-12d3-a456-426614174111",
  })
  @IsUUID()
  user_id: string;

  @ApiPropertyOptional({
    description: "Filter by status",
    enum: ExamSessionStatus,
  })
  @IsOptional()
  @IsEnum(ExamSessionStatus)
  status?: ExamSessionStatus;
}
