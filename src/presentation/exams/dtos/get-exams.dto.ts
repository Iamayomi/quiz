import { ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from "class-validator";
import { ExamStatus, ExamType } from "@/common";

/**
 * Admin Exams Filters DTO
 */
// export class AdminExamsFiltersDto {
//   @ApiPropertyOptional({
//     enum: ExamType,
//     description: "Filter exams by exam type",
//     example: ExamType.MOCK,
//   })
//   @IsOptional()
//   @IsEnum(ExamType)
//   exam_type?: ExamType;

//   @ApiPropertyOptional({
//     example: "Mathematics",
//     description: "Subject name",
//   })
//   @IsOptional()
//   @IsString()
//   subject?: string;

//   @ApiPropertyOptional({
//     enum: ExamStatus,
//     description: "Filter exams by status",
//     example: ExamStatus.SCHEDULED,
//   })
//   @IsOptional()
//   @IsEnum(ExamStatus)
//   status?: ExamStatus;
// }

/**
 * Date Range DTO
 */
export class DateRangeDto {
  @ApiPropertyOptional({
    description: "Start date (ISO 8601)",
    example: "2025-01-01",
  })
  @IsOptional()
  @IsString()
  from?: string;

  @ApiPropertyOptional({
    description: "End date (ISO 8601)",
    example: "2025-12-31",
  })
  @IsOptional()
  @IsString()
  to?: string;
}

/**
 * Admin Get Exams Query DTO
 */
export class AdminGetExamsDto {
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
    description: "Number of records per page (max 100)",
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
    description: "Search by exam title or description",
    example: "mathematics",
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: "Field to sort by",
    example: "created_at",
  })
  @IsOptional()
  @IsString()
  sort_by?: string;

  @ApiPropertyOptional({
    description: "Sort order",
    example: "DESC",
  })
  @IsOptional()
  @IsString()
  sort_order?: "ASC" | "DESC";

  @ApiPropertyOptional({
    description: "Fields to include in response (comma-separated)",
    example: "id,title,examType,status",
    isArray: true,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => {
    if (typeof value === "string") {
      return value.split(",").map(field => field.trim());
    }
    return value;
  })
  fields?: string[];

  // Support for nested filters (e.g. ?filters[subject]=Math)
  // @ApiPropertyOptional({
  //   description: "Advanced exam filters (Nested)",
  //   type: AdminExamsFiltersDto,
  // })
  // @IsOptional()
  // @ValidateNested()
  // @Type(() => AdminExamsFiltersDto)
  // filters?: AdminExamsFiltersDto;

  // @ApiPropertyOptional({
  //   description: "Filter exams by date range (Nested)",
  //   type: DateRangeDto,
  // })
  // @IsOptional()
  // @ValidateNested()
  // @Type(() => DateRangeDto)
  // date_range?: DateRangeDto;

  @ApiPropertyOptional({
    enum: ExamType,
    description: "Filter exams by exam type",
    example: ExamType.MOCK,
  })
  @IsOptional()
  @IsEnum(ExamType)
  exam_type?: ExamType;

  @ApiPropertyOptional({
    example: "Mathematics",
    description: "Subject name",
  })
  @IsOptional()
  @IsString()
  subject?: string;

  @ApiPropertyOptional({
    enum: ExamStatus,
    description: "Filter exams by status",
    example: ExamStatus.SCHEDULED,
  })
  @IsOptional()
  @IsEnum(ExamStatus)
  status?: ExamStatus;

  @ApiPropertyOptional({
    description: "Start date (ISO 8601)",
    example: "2025-01-01",
  })
  @IsOptional()
  @IsString()
  from?: string;

  @ApiPropertyOptional({
    description: "End date (ISO 8601)",
    example: "2025-12-31",
  })
  @IsOptional()
  @IsString()
  to?: string;

  @ApiPropertyOptional({
    description: "Include exams not visible to students (draft/archived)",
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  include_hidden?: boolean;
}
