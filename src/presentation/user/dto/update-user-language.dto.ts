import { ApiProperty } from "@nestjs/swagger";
import { IsEnum } from "class-validator";
import { LanguageCode } from "@/common";

export class UpdateUserLanguageDto {
  @ApiProperty({
    description: "Preferred language",
    enum: LanguageCode,
    example: LanguageCode.EN,
  })
  @IsEnum(LanguageCode)
  language: LanguageCode;
}
