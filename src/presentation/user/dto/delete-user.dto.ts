import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsUUID } from "class-validator";

export class DeleteUserDto {
  @ApiProperty({
    description: "User ID",
    example: "15131537-5ddc-421a-a6ba-68fa0a11b2ec",
  })
  @IsString()
  @IsUUID("4", { message: "Please provide a valid user ID" })
  user_id: string;

  @ApiProperty({
    description: "Password (required for LOCAL accounts)",
    required: false,
  })
  @IsString()
  password?: string;
}
