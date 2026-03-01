import { PartialType, ApiProperty } from "@nestjs/swagger";
import { IsString, IsUUID } from "class-validator";
import { CreateQuestionDto } from "./create-question.dto";

export class UpdateQuestionDto extends PartialType(CreateQuestionDto) {
  @ApiProperty({
    description: "Question ID",
    example: "15131537-5ddc-421a-a6ba-68fa0a11b2ec",
  })
  @IsString()
  @IsUUID("4", { message: "Please provide a valid question ID" })
  question_id: string;
}
