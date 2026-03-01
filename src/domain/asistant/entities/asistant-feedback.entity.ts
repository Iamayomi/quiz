import { AsistantFeedbackProps, AsistantFeedbackResponse } from "../interfaces";

export class AsistantFeedbackEntity {
  private constructor(private readonly props: AsistantFeedbackProps) {}

  static create(
    props: Omit<AsistantFeedbackProps, "id" | "created_at">
  ): AsistantFeedbackEntity {
    return new AsistantFeedbackEntity({
      ...props,
      created_at: new Date(),
    });
  }

  static fromPersistence(props: AsistantFeedbackProps): AsistantFeedbackEntity {
    return new AsistantFeedbackEntity({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get messageId(): string {
    return this.props.message_id;
  }

  get userId(): string {
    return this.props.user_id;
  }

  get rating(): number {
    return this.props.rating as number;
  }

  get comment(): string | null | undefined {
    return this.props.comment ?? null;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  toJSON(): AsistantFeedbackResponse {
    return {
      id: this.props.id!,
      message_id: this.props.message_id,
      user_id: this.props.user_id,
      rating: this.props.rating as number,
      comment: this.props.comment ?? null,
      created_at: this.props.created_at!,
    };
  }
}
