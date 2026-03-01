import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsUUID, MinLength } from "class-validator";

export class ChangePasswordDto {
  @ApiProperty({
    description: "User ID",
    example: "15131537-5ddc-421a-a6ba-68fa0a11b2ec",
  })
  @IsString()
  @IsUUID("4", { message: "Please provide a valid user ID" })
  user_id: string;

  @ApiProperty({
    description: "Current password for verification",
    example: "CurrentPass123!",
    minLength: 8,
  })
  @IsString()
  @MinLength(8)
  current_password: string;

  @ApiProperty({
    description: "New password (minimum 8 characters)",
    example: "NewSecurePass123!",
    minLength: 8,
  })
  @IsString()
  @MinLength(8)
  new_password: string;
}
