import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from "class-validator";

export class SubmitAsistantFeedbackDto {
  @ApiProperty({
    description: "Asistant message ID",
    example: "uuid-message-id",
  })
  @IsUUID()
  message_id: string;

  @ApiProperty({
    description: "Rating from 1 to 5",
    example: 5,
  })
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiPropertyOptional({
    description: "Optional feedback comment",
  })
  @IsOptional()
  @IsString()
  comment?: string;
}
