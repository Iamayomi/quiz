import {
  UserAnswerProps,
  UserAnswerResponse,
  UserAnswerSnapshotProps,
} from "../interfaces";

export class UserAnswer {
  private constructor(private readonly props: UserAnswerProps) {}

  static create(
    props: Omit<UserAnswerProps, "id" | "answered_at">
  ): UserAnswer {
    return new UserAnswer({
      ...props,
      answered_at: new Date(),
    });
  }

  static fromPersistence(props: UserAnswerProps): UserAnswer {
    return new UserAnswer({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get sessionId(): string {
    return this.props.session_id;
  }

  get questionId(): string {
    return this.props.question_id;
  }

  get optionId(): string | null | undefined {
    return this.props.option_id ?? null;
  }

  get answerText(): string | null | undefined {
    return this.props.answer_text ?? null;
  }

  get isCorrect(): boolean | null | undefined {
    return this.props.is_correct ?? null;
  }

  get answeredAt(): Date {
    return this.props.answered_at;
  }

  update(patch: Partial<UserAnswerProps>): UserAnswer {
    return new UserAnswer({
      ...this.props,
      ...patch,
    });
  }

  snapshot(): UserAnswerSnapshotProps {
    return {
      id: this.props.id,
      session_id: this.props.session_id,
      question_id: this.props.question_id,
      option_id: this.props.option_id ?? null,
      answer_text: this.props.answer_text ?? null,
      is_correct: this.props.is_correct ?? null,
      answered_at: this.props.answered_at,
    };
  }

  toJSON(): UserAnswerResponse {
    return {
      id: this.props.id!,
      session_id: this.props.session_id,
      question_id: this.props.question_id,
      option_id: this.props.option_id ?? null,
      answer_text: this.props.answer_text ?? null,
      is_correct: this.props.is_correct ?? null,
      answered_at: this.props.answered_at,
    };
  }
}
