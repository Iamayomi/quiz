import { DepartmentType, LanguageCode, UserStatus } from "@/common";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import { AppearanceSettingsDto } from "@/presentation/user/dto";

export class AdminUpdateUserDto {
  @ApiProperty({
    description: "User ID",
    example: "15131537-5ddc-421a-a6ba-68fa0a11b2ec",
  })
  @IsString()
  @IsUUID("4", { message: "Please provide a valid user ID" })
  user_id: string;

  @ApiPropertyOptional({
    description: "User full name",
    example: "Ayomide Johnson",
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  full_name?: string;

  @ApiPropertyOptional({
    description: "User email",
    example: "ayomide_dev@gmail.com",
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  email?: string;

  @ApiPropertyOptional({
    description: "Username (unique)",
    example: "ayomide_dev",
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  username?: string;

  @ApiPropertyOptional({
    description: "Phone number",
    example: "+2348012345678",
  })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiPropertyOptional({
    description: "User status",
    example: UserStatus.ACTIVE,
    enum: UserStatus,
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  @IsEnum(UserStatus)
  status?: UserStatus;

  @ApiPropertyOptional({
    description: "User department",
    example: DepartmentType.COMMERCIAL,
    enum: DepartmentType,
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  @IsEnum(DepartmentType)
  department?: DepartmentType;

  @ApiPropertyOptional({
    description: "User year of exams",
    example: "2025",
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  year_of_exams?: string;

  @ApiPropertyOptional({
    description: "Preferred language",
    example: LanguageCode.EN,
    enum: LanguageCode,
  })
  @IsOptional()
  @IsEnum(LanguageCode)
  language?: LanguageCode;

  @ApiPropertyOptional({
    description: "Appearance preferences",
    type: AppearanceSettingsDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => AppearanceSettingsDto)
  appearance?: AppearanceSettingsDto;

  @ApiPropertyOptional({
    description: "User password",
    example: "password123",
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  password?: string;

  @ApiPropertyOptional({
    description: "User is email verified",
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  is_email_verified?: boolean;

  @ApiPropertyOptional({
    description: "User avatar URL",
    example: "https://example.com/avatar.jpg",
  })
  @IsOptional()
  @IsString()
  avatar_url?: string;
}
