import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  Max,
  Min,
} from "class-validator";
import { Role } from "@/common";

export class AdminGetUsersByRoleDto {
  @ApiProperty({
    enum: Role,
    description: "Filter users by role",
    example: Role.USER,
  })
  @IsEnum(Role)
  role: Role;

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
    description: "Include soft-deleted users",
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  include_deleted?: boolean;
}
