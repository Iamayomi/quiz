import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsUUID } from "class-validator";

export class UploadAsistantAssetDto {
  @ApiPropertyOptional({
    description: "Asistant session ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsOptional()
  @IsUUID()
  session_id?: string;

  @ApiProperty({
    type: "string",
    format: "binary",
    description: "Image or PDF file (max size: 10MB)",
  })
  user_id: string;
  file: Express.Multer.File;
}
