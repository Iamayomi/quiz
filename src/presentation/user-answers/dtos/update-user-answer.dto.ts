import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsBoolean, IsOptional, IsString, IsUUID } from "class-validator";

export class UpdateUserAnswerDto {
  @ApiProperty({
    description: "Answer ID",
    example: "123e4567-e89b-12d3-a456-426614174555",
  })
  @IsUUID()
  answer_id: string;

  @ApiPropertyOptional({
    description: "Selected option ID",
    example: "123e4567-e89b-12d3-a456-426614174444",
  })
  @IsOptional()
  @IsUUID()
  option_id?: string;

  @ApiPropertyOptional({
    description: "Answer text",
    example: "true",
  })
  @IsOptional()
  @IsString()
  answer_text?: string;

  @ApiPropertyOptional({
    description: "Override correctness (admin only)",
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  is_correct?: boolean;
}
