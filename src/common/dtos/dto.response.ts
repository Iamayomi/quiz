import { ApiProperty } from "@nestjs/swagger";
import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  IsInt,
} from "class-validator";

export class ValidationErrorDto {
  @ApiProperty({ required: false, description: "Field that failed validation" })
  @IsOptional()
  @IsString()
  field?: string;

  @ApiProperty({ description: "Validation message" })
  @IsString()
  message: string;
}

export class SuccessResponseDto<T = any> {
  @ApiProperty({ example: true })
  @IsBoolean()
  success: true;

  @ApiProperty({ example: 200 })
  @IsInt()
  statusCode: number;

  @ApiProperty({ example: "Operation successful" })
  @IsString()
  message: string;

  @ApiProperty({ required: false })
  @IsOptional()
  data: T | null;

  @ApiProperty({ example: "2025-12-10T00:00:00.000Z" })
  @IsString()
  timestamp: string;

  @ApiProperty({ example: "/v1/auth/login" })
  @IsString()
  path: string;

  @ApiProperty({ example: "uuid" })
  @IsString()
  requestId: string;
}

export class ErrorResponseDto {
  @ApiProperty({ example: false })
  @IsBoolean()
  success: false;

  @ApiProperty({ example: 400 })
  @IsInt()
  statusCode: number;

  @ApiProperty({ example: "Validation failed" })
  @IsString()
  message: string;

  @ApiProperty({ type: [ValidationErrorDto], required: false })
  @IsOptional()
  @IsArray()
  errors?: ValidationErrorDto[];

  @ApiProperty({ example: "2025-12-10T00:00:00.000Z" })
  @IsString()
  timestamp: string;

  @ApiProperty({ example: "/v1/auth/register" })
  @IsString()
  path: string;

  @ApiProperty({ example: "uuid" })
  @IsString()
  requestId: string;
}
