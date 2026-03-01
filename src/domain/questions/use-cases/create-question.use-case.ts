import { Injectable } from "@nestjs/common";
import { QuestionType, StructuredLogger } from "@/common";
import {
  QuestionRepository,
  ExamRepository,
  SubjectRepository,
  QuestionOptionRepository,
} from "@/infrastructure";
import { CreateQuestionDto } from "@/presentation/questions/dtos";
import { QuestionCreationStrategyFactory } from "../strategies/question-creation.strategy";
import { Question } from "../entities";
import { QuestionResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * CreateQuestionUseCase
 * @description Use case for creating a question.
 */
@Injectable()
export class CreateQuestionUseCase {
  private readonly logger = new StructuredLogger(CreateQuestionUseCase.name);

  constructor(
    private readonly questionRepository: QuestionRepository,
    private readonly examRepository: ExamRepository,
    private readonly subjectRepository: SubjectRepository,
    private readonly questionOptionRepository: QuestionOptionRepository
  ) {}

  async execute(payload: CreateQuestionDto): Promise<QuestionResponse> {
    try {
      this.logger.info("Creating new question", { examId: payload.exam_id });

      // 1. Validate Exam Exists
      const exam = await this.examRepository.findById(payload.exam_id);
      if (!exam) {
        this.logger.warn("Exam not found for question creation", {
          examId: payload.exam_id,
        });
        return ResponseBuilder.error<QuestionResponse>(
          createNotFoundError("Exam", "exam_id")
        );
      }

      // 2. Check if questions count exceeds totalQuestions
      const questionsCount = await this.questionRepository.countByExamId(
        payload.exam_id
      );

      if (exam.totalQuestions > 0 && questionsCount >= exam.totalQuestions) {
        this.logger.warn("Exam has reached maximum question limit", {
          examId: payload.exam_id,
          totalQuestions: exam.totalQuestions,
        });
        return ResponseBuilder.error<QuestionResponse>(
          createBadRequestError(
            `Exam \"${exam.title}\" has reached its maximum limit of ${exam.totalQuestions} questions.`,
            "exam_id"
          )
        );
      }

      // 3. Resolve Subject
      let subjectId = payload.subject_id;

      // If subject name is provided and no subject_id, resolve it
      if (!subjectId && payload.subject) {
        const subjectFound = await this.subjectRepository.findByName(
          payload.subject
        );
        if (subjectFound) {
          subjectId = subjectFound.id;
          this.logger.info("Resolved subject name to ID", {
            subjectName: payload.subject,
            subjectId,
          });
        } else {
          this.logger.warn("Subject not found for question creation", {
            subjectName: payload.subject,
          });
          return ResponseBuilder.error<QuestionResponse>(
            createNotFoundError("Subject", "subject")
          );
        }
      }

      // If no subject_id provided (or resolved), default to exam's subjectId
      if (!subjectId && exam.subjectId) {
        subjectId = exam.subjectId;
        this.logger.info("Defaulting question subject to exam subject", {
          subjectId,
        });
      }

      // Validate Subject Exists (if we have one now)
      if (subjectId) {
        const subject = await this.subjectRepository.findById(subjectId);
        if (!subject) {
          this.logger.warn("Subject not found for question creation", {
            subjectId,
          });
          return ResponseBuilder.error<QuestionResponse>(
            createNotFoundError("Subject", "subject_id")
          );
        }
      }

      // 4. Validate Content Structure based on Type
      try {
        this.validateContent(payload.content, payload.question_type);
        const strategy = QuestionCreationStrategyFactory.createStrategy(
          payload.question_type
        );
        strategy.validate(payload);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Invalid question payload";
        return ResponseBuilder.error<QuestionResponse>(
          createBadRequestError(message, "content")
        );
      }

      // 5. Create Question
      const questionEntity = Question.create({
        exam_id: payload.exam_id,
        subject_id: subjectId ?? null,
        content: payload.content,
        question_type: payload.question_type,
        meta: payload.meta ?? {},
      });

      const question =
        await this.questionRepository.createEntity(questionEntity);

      const strategy = QuestionCreationStrategyFactory.createStrategy(
        payload.question_type
      );

      await strategy.createOptions(
        question.id!,
        payload,
        this.questionOptionRepository
      );

      this.logger.info("Question created successfully", { id: question.id });
      return ResponseBuilder.success<QuestionResponse>(
        question.toJSON(),
        "Question created successfully",
        201
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to create question",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<QuestionResponse>(
        createInternalError("Failed to create question")
      );
    }
  }

  private validateContent(content: Record<string, any>, type: QuestionType) {
    if (!content.text) {
      throw new Error("Question content must have 'text'");
    }

    switch (type) {
      case QuestionType.MCQ:
      case QuestionType.MCQ_MULTI:
        break;
      case QuestionType.BOOLEAN:
        if (
          content.answer !== true &&
          content.answer !== false &&
          content.answer !== "true" &&
          content.answer !== "false"
        ) {
          throw new Error("Boolean questions must have a boolean answer");
        }
        break;
    }
  }
}
