import {
  QuestionProps,
  QuestionResponse,
  QuestionSnapshotProps,
} from "../interfaces";

export class Question {
  private constructor(private readonly props: QuestionProps) {}

  static create(
    props: Omit<QuestionProps, "id" | "created_at" | "updated_at">
  ): Question {
    const now = new Date();
    return new Question({
      ...props,
      created_at: now,
      updated_at: now,
    });
  }

  static fromPersistence(props: QuestionProps): Question {
    return new Question({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get examId(): string | null | undefined {
    return this.props.exam_id ?? null;
  }

  get subjectId(): string | null | undefined {
    return this.props.subject_id ?? null;
  }

  get content() {
    return this.props.content;
  }

  get questionType() {
    return this.props.question_type;
  }

  get question_type() {
    return this.props.question_type;
  }

  get meta() {
    return this.props.meta ?? {};
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  get updatedAt(): Date | undefined {
    return this.props.updated_at;
  }

  update(patch: Partial<QuestionProps>): Question {
    return new Question({
      ...this.props,
      ...patch,
      updated_at: new Date(),
    });
  }

  snapshot(): QuestionSnapshotProps {
    return {
      id: this.props.id,
      exam_id: this.props.exam_id ?? null,
      subject_id: this.props.subject_id ?? null,
      content: this.props.content,
      question_type: this.props.question_type,
      meta: this.props.meta ?? {},
    };
  }

  toJSON(): QuestionResponse {
    return {
      id: this.props.id!,
      exam_id: this.props.exam_id ?? null,
      subject_id: this.props.subject_id ?? null,
      content: this.props.content,
      question_type: this.props.question_type,
      meta: this.props.meta ?? {},
      created_at: this.props.created_at!,
      updated_at: this.props.updated_at!,
    };
  }
}
