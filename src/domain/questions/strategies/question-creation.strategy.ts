import { BadRequestException } from "@nestjs/common";
import { QuestionType } from "@/common";
import { QuestionOptionRepository } from "@/infrastructure";
import { CreateQuestionDto } from "@/presentation/questions/dtos";
import { QuestionOption } from "../entities";

export interface QuestionCreationStrategy {
  validate(payload: CreateQuestionDto): void;
  createOptions(
    questionId: string,
    payload: CreateQuestionDto,
    optionRepository: QuestionOptionRepository
  ): Promise<QuestionOption[]>;
}

const validateOptionContent = (options: CreateQuestionDto["options"]) => {
  if (!options) return;
  for (const option of options) {
    if (!option.content) {
      throw new BadRequestException("Each option must have content");
    }
    const hasText =
      typeof option.content.text === "string" &&
      option.content.text.trim().length > 0;
    const hasImage =
      typeof option.content.image === "string" &&
      option.content.image.trim().length > 0;
    if (!hasText && !hasImage) {
      throw new BadRequestException(
        "Each option must have content.text or content.image"
      );
    }
  }
};

export class MCQQuestionStrategy implements QuestionCreationStrategy {
  validate(payload: CreateQuestionDto): void {
    if (!payload.options || payload.options.length < 2) {
      throw new BadRequestException(
        "MCQ questions must have at least 2 options"
      );
    }
    validateOptionContent(payload.options);
    const correctOptions = payload.options.filter(opt => opt.is_correct);
    if (correctOptions.length !== 1) {
      throw new BadRequestException(
        "MCQ questions must have exactly one correct option"
      );
    }
  }

  async createOptions(
    questionId: string,
    payload: CreateQuestionDto,
    optionRepository: QuestionOptionRepository
  ): Promise<QuestionOption[]> {
    const optionEntities = payload.options!.map(opt =>
      QuestionOption.create({
        question_id: questionId,
        content: opt.content,
        is_correct: opt.is_correct || false,
      })
    );
    return await optionRepository.createEntities(optionEntities);
  }
}

export class MCQMultiQuestionStrategy implements QuestionCreationStrategy {
  validate(payload: CreateQuestionDto): void {
    if (!payload.options || payload.options.length < 2) {
      throw new BadRequestException(
        "MCQ Multi questions must have at least 2 options"
      );
    }
    validateOptionContent(payload.options);
    const correctOptions = payload.options.filter(opt => opt.is_correct);
    if (correctOptions.length < 1) {
      throw new BadRequestException(
        "MCQ Multi questions must have at least one correct option"
      );
    }
  }

  async createOptions(
    questionId: string,
    payload: CreateQuestionDto,
    optionRepository: QuestionOptionRepository
  ): Promise<QuestionOption[]> {
    const optionEntities = payload.options!.map(opt =>
      QuestionOption.create({
        question_id: questionId,
        content: opt.content,
        is_correct: opt.is_correct || false,
      })
    );
    return await optionRepository.createEntities(optionEntities);
  }
}

export class BooleanQuestionStrategy implements QuestionCreationStrategy {
  validate(payload: CreateQuestionDto): void {
    if (payload.options && payload.options.length > 0) {
      throw new BadRequestException(
        "Boolean questions should not have options"
      );
    }
    const answer = payload.content.answer;
    if (answer === undefined || answer === null || answer === "") {
      throw new BadRequestException("Boolean questions must have an answer");
    }
    if (
      answer !== true &&
      answer !== false &&
      answer !== "true" &&
      answer !== "false"
    ) {
      throw new BadRequestException(
        "Boolean questions must have a boolean answer"
      );
    }
  }

  async createOptions(
    questionId: string,
    payload: CreateQuestionDto,
    optionRepository: QuestionOptionRepository
  ): Promise<QuestionOption[]> {
    // Boolean questions don't have options
    return [];
  }
}

export class TextQuestionStrategy implements QuestionCreationStrategy {
  validate(payload: CreateQuestionDto): void {
    if (payload.options && payload.options.length > 0) {
      throw new BadRequestException("Text questions should not have options");
    }
    if (
      payload.content.answer === undefined ||
      payload.content.answer === null ||
      payload.content.answer === "" ||
      (typeof payload.content.answer === "string" &&
        payload.content.answer.trim().length === 0)
    ) {
      throw new BadRequestException("Text questions must have an answer");
    }
  }

  async createOptions(
    questionId: string,
    payload: CreateQuestionDto,
    optionRepository: QuestionOptionRepository
  ): Promise<QuestionOption[]> {
    // Text questions don't have options
    return [];
  }
}

export class QuestionCreationStrategyFactory {
  static createStrategy(type: QuestionType): QuestionCreationStrategy {
    switch (type) {
      case QuestionType.MCQ:
        return new MCQQuestionStrategy();
      case QuestionType.MCQ_MULTI:
        return new MCQMultiQuestionStrategy();
      case QuestionType.BOOLEAN:
        return new BooleanQuestionStrategy();
      case QuestionType.SHORT:
      case QuestionType.LONG:
        return new TextQuestionStrategy();
      default:
        throw new BadRequestException(`Unsupported question type: ${type}`);
    }
  }
}
