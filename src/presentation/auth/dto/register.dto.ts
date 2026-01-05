import {
  IsEmail,
  IsString,
  MinLength,
  IsOptional,
  IsInt,
  IsIn,
  IsPhoneNumber,
  Matches,
  IsEnum,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AuthProvider, DepartmentType } from '@/common';

export class RegisterDto {
  @ApiProperty({ example: 'user@example.com', description: 'User email address' })
  @IsEmail({}, { message: 'Invalid email format' })
  email: string;

  @ApiProperty({ example: 'John Doe', description: 'Full name of user' })
  @IsString()
  @MinLength(2)
  fullName: string;

  @ApiProperty({ example: 'strongPass123!', minLength: 8 })
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @Matches(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message: 'Password must contain uppercase, lowercase and number',
  })
  password: string;

  // @ApiPropertyOptional({ example: 'johndoe2025' })
  // @IsOptional()
  // @IsString()
  // @Matches(/^[a-zA-Z0-9_]+$/, { message: 'Username can only contain letters, numbers and underscore' })
  // username?: string;

  // @ApiPropertyOptional({ example: '+1234567890' })
  // @IsOptional()
  // @IsPhoneNumber()
  // phone?: string;

  @ApiPropertyOptional({ example: '2025', description: 'Year of university entrance/exams' })
  @IsOptional()
  @IsString()
  yearOfExams?: string;

  @ApiPropertyOptional({
    description: "Department type",
    example: DepartmentType.SCIENCE,
    enum: DepartmentType,
  })
  @IsOptional()
  @IsString()
  @IsEnum(DepartmentType, { message: 'department must be one of arts, science and commercial' })
  department?: DepartmentType;
}