import {
  ExamAudience,
  ExamBoard,
  ExamDifficulty,
  ExamPassPercentage,
  ExamStatus,
  ExamType,
} from "@/common";
import { ExamResponse, ExamsProps } from "../interfaces";

export class Examinations {
  private constructor(private readonly props: ExamsProps) { }

  static create(
    props: Omit<ExamsProps, "id" | "created_at" | "updated_at">
  ): Examinations {
    const now = new Date();
    return new Examinations({
      ...props,
      exam_type: props.exam_type || ExamType.MOCK,
      exam_tags: props.exam_tags ?? [],
      total_mark: props.total_mark ?? props.total_questions ?? 0,
      exam_board: props.exam_board || ExamBoard.BOTH,
      exam_difficulty: props.exam_difficulty || ExamDifficulty.EASY,
      pass_percentage: props.pass_percentage || ExamPassPercentage.ZERO,
      exam_audience: props.exam_audience || ExamAudience.STUDENTS,
      created_at: now,
      updated_at: now,
    });
  }

  static fromPersistence(doc: ExamsProps): Examinations {
    return new Examinations({ ...doc });
  }

  // Getters
  get id(): string | undefined {
    return this.props.id;
  }

  get title(): string {
    return this.props.title;
  }

  get description(): string | null | undefined {
    return this.props.description ?? null;
  }

  get examType(): ExamType {
    return this.props.exam_type;
  }

  get subjectId(): string | null | undefined {
    return this.props.subject_id ?? null;
  }

  get totalQuestions(): number {
    return this.props.total_questions;
  }

  get durationMinutes(): number {
    return this.props.duration_minutes;
  }

  get releaseDate(): Date | undefined {
    return this.props.release_date;
  }

  get examTags(): string[] {
    return this.props.exam_tags ?? [];
  }

  get totalMark(): number {
    return this.props.total_mark;
  }

  get examBoard(): ExamBoard {
    return this.props.exam_board;
  }

  get examDifficulty(): ExamDifficulty {
    return this.props.exam_difficulty;
  }

  get passPercentage(): ExamPassPercentage {
    return this.props.pass_percentage;
  }

  get examAudience(): ExamAudience {
    return this.props.exam_audience;
  }

  get status(): ExamStatus {
    return this.props.status;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  get updatedAt(): Date | undefined {
    return this.props.updated_at;
  }

  update(data: Partial<ExamsProps>): Examinations {
    return new Examinations({
      ...this.props,
      ...data,
      updated_at: new Date(),
    });
  }

  updateStatus(): Examinations {
    if (this.props.status === ExamStatus.COMPLETED) return this;
    return this.update({
      status: ExamStatus.COMPLETED,
      updated_at: new Date(),
    });
  }

  toJSON(): ExamResponse {
    return {
      ...this.props,
      id: this.props.id!,
      created_at: this.props.created_at!,
      updated_at: this.props.updated_at!,
    };
  }
}
