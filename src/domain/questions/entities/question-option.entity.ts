import {
  QuestionOptionProps,
  QuestionOptionResponse,
  QuestionOptionSnapshotProps,
} from "../interfaces";

export class QuestionOption {
  private constructor(private readonly props: QuestionOptionProps) {}

  static create(
    props: Omit<QuestionOptionProps, "id" | "created_at" | "updated_at">
  ): QuestionOption {
    const now = new Date();
    return new QuestionOption({
      ...props,
      created_at: now,
      updated_at: now,
    });
  }

  static fromPersistence(props: QuestionOptionProps): QuestionOption {
    return new QuestionOption({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get questionId(): string {
    return this.props.question_id;
  }

  get content() {
    return this.props.content;
  }

  get isCorrect(): boolean {
    return this.props.is_correct;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  get updatedAt(): Date | undefined {
    return this.props.updated_at;
  }

  update(patch: Partial<QuestionOptionProps>): QuestionOption {
    return new QuestionOption({
      ...this.props,
      ...patch,
      updated_at: new Date(),
    });
  }

  snapshot(): QuestionOptionSnapshotProps {
    return {
      id: this.props.id,
      question_id: this.props.question_id,
      content: this.props.content,
      is_correct: this.props.is_correct,
    };
  }

  toJSON(): QuestionOptionResponse {
    return {
      id: this.props.id!,
      question_id: this.props.question_id,
      content: this.props.content,
      is_correct: this.props.is_correct,
      created_at: this.props.created_at!,
      updated_at: this.props.updated_at!,
    };
  }
}
