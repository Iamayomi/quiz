import { AuthProvider, Role } from "@/common";
import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsOptional, IsString, MaxLength } from "class-validator";

import { AdminUpdateUserDto } from "./admin-update-user.dto";

export class SuperAdminUpdateUserDto extends AdminUpdateUserDto {
  @ApiPropertyOptional({
    description: "User role",
    example: Role.ADMIN,
    enum: Role,
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  @IsEnum(Role)
  new_role?: Role;

  @ApiPropertyOptional({
    description: "User provider",
    example: AuthProvider.EMAIL,
    enum: AuthProvider,
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  @IsEnum(AuthProvider)
  provider?: AuthProvider;

  @ApiPropertyOptional({
    description: "User provider ID",
    example: "1234567890",
  })
  @IsOptional()
  @IsString()
  provider_id?: string;
}
