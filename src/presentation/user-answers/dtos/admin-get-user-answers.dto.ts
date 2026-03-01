import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsUUID } from "class-validator";
import { GetUserAnswersDto } from "./get-user-answers.dto";

export class AdminGetUserAnswersDto extends GetUserAnswersDto {
  @ApiPropertyOptional({
    description: "Filter by user ID",
    example: "123e4567-e89b-12d3-a456-426614174111",
  })
  @IsOptional()
  @IsUUID()
  user_id?: string;
}
