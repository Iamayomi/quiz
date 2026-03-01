import { UserRole, UserStatus } from "@/common";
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
  ValidateNested,
} from "class-validator";

/**
 * Admin Users Filter DTO
 */
export class AdminUsersFiltersDto {
  @ApiPropertyOptional({
    enum: UserRole,
    description: "Filter users by assigned role",
    example: UserRole.USER,
  })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;

  @ApiPropertyOptional({
    description: "Filter by email verification status",
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  is_email_verified?: boolean;

  @ApiPropertyOptional({
    enum: UserStatus,
    description: "Filter by user account status",
    example: UserStatus.ACTIVE,
  })
  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;

  @ApiPropertyOptional({
    description: "Filter by subscription status",
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  is_subscribed?: boolean;

}

/**
 * Date Range Filter DTO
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
 * Admin Get Users Query DTO
 */
export class AdminGetUsersDto {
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
    description: "Search by email, username, or full name",
    example: "ayomide",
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
  sort_order?: string;

  @ApiPropertyOptional({
    description: "Fields to include in response (comma-separated)",
    example: "id,email,fullName",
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

  @ApiPropertyOptional({
    description: "Advanced filters",
    type: AdminUsersFiltersDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => AdminUsersFiltersDto)
  filters?: AdminUsersFiltersDto;

  @ApiPropertyOptional({
    description: "Filter users by date range",
    type: DateRangeDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => DateRangeDto)
  date_range?: DateRangeDto;

  @ApiPropertyOptional({
    description: "Include soft-deleted users",
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  include_deleted?: boolean;
}
