import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import { QuestionType } from "@/common";
import { CreateOptionDto } from "./create-option.dto";

export class QuestionContentDto {
  @ApiProperty({
    description: "The text content of the question",
    example: "What is the capital of France?",
  })
  @IsString()
  @IsNotEmpty()
  text: string;

  @ApiPropertyOptional({
    description: "Optional images associated with the question",
    example: ["https://example.com/image1.jpg"],
  })
  @IsArray()
  @IsOptional()
  images?: string[];

  @ApiPropertyOptional({
    description: "The correct answer",
    example: "Paris",
  })
  @IsOptional()
  answer?: string | string[] | boolean | number;

  @ApiPropertyOptional({
    description: "Explanation for the correct answer",
  })
  @IsString()
  @IsOptional()
  explanation?: string;

  @ApiPropertyOptional({
    description: "Hint for the question",
  })
  @IsString()
  @IsOptional()
  hint?: string;

  @ApiPropertyOptional({
    description: "Flexible data container for custom question properties",
    example: { custom_field: "value" },
  })
  @IsObject()
  @IsOptional()
  data?: Record<string, any>;
}

export class QuestionMetaDto {
  @ApiPropertyOptional({
    description: "Tags for categorization",
    example: ["geography", "capitals"],
  })
  @IsArray()
  @IsOptional()
  tags?: string[];

  @ApiPropertyOptional({
    description: "Estimated time to solve in seconds",
    example: 30,
  })
  @IsNumber()
  @IsOptional()
  time_estimate?: number;

  @ApiPropertyOptional({
    description: "Attachment URLs",
  })
  @IsArray()
  @IsOptional()
  attachments?: string[];
}

export class CreateQuestionDto {
  @ApiProperty({
    description: "The ID of the exam this question belongs to",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID()
  @IsNotEmpty()
  exam_id: string;

  @ApiPropertyOptional({
    description: "The ID of the subject this question belongs to",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID()
  @IsOptional()
  subject_id?: string;

  @ApiPropertyOptional({
    description: "The name of the subject (e.g., Mathematics)",
    example: "Mathematics",
  })
  @IsString()
  @IsOptional()
  subject?: string;

  @ApiProperty({
    description: "The content of the question (JSON)",
    type: QuestionContentDto,
  })
  @ValidateNested()
  @Type(() => QuestionContentDto)
  @IsNotEmpty()
  content: QuestionContentDto;

  @ApiPropertyOptional({
    description: "The options for the question (used for MCQ / MCQ_MULTI)",
    type: [CreateOptionDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOptionDto)
  @IsOptional()
  options?: CreateOptionDto[];

  @ApiProperty({
    description: "The type of the question",
    enum: QuestionType,
    example: QuestionType.MCQ,
  })
  @IsEnum(QuestionType)
  @IsNotEmpty()
  question_type: QuestionType;

  @ApiPropertyOptional({
    description: "Additional metadata for the question",
    type: QuestionMetaDto,
  })
  @ValidateNested()
  @Type(() => QuestionMetaDto)
  @IsOptional()
  meta?: QuestionMetaDto;
}
