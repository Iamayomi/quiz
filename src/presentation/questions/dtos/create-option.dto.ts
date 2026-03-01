import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsBoolean, IsNotEmpty, IsObject, IsOptional } from "class-validator";

export class CreateOptionDto {
  @ApiProperty({
    description: "The content of the option (JSON)",
    example: { text: "Paris", image: "https://example.com/paris.jpg" },
  })
  @IsObject()
  @IsNotEmpty()
  content: Record<string, any>;

  @ApiPropertyOptional({
    description: "Whether this option is correct",
    default: false,
  })
  @IsBoolean()
  @IsOptional()
  is_correct?: boolean = false;
}
