import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class UploadAvatarDto {
  @ApiProperty({
    description: "User ID",
    example: "15131537-5ddc-421a-a6ba-68fa0a11b2ec",
  })
  @IsString()
  user_id: string;

  @ApiProperty({
    type: "string",
    format: "binary",
    description: "Image file (JPEG, PNG, WEBP). Max size: 5MB",
  })
  @IsNotEmpty()
  file: Express.Multer.File;
}
