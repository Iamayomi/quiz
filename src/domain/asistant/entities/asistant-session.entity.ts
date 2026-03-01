import { AsistantSessionResponse, AsistantSessionProps } from "../interfaces";
import { AsistantSessionStatus } from "@/common";

export class AsistantSessionEntity {
  private constructor(private readonly props: AsistantSessionProps) {}

  static create(
    props: Omit<AsistantSessionProps, "id" | "created_at" | "updated_at">
  ): AsistantSessionEntity {
    const now = new Date();
    return new AsistantSessionEntity({
      ...props,
      status: props.status ?? AsistantSessionStatus.ACTIVE,
      message_count: props.message_count ?? 0,
      total_tokens: props.total_tokens ?? 0,
      created_at: now,
      updated_at: now,
    });
  }

  static fromPersistence(props: AsistantSessionProps): AsistantSessionEntity {
    return new AsistantSessionEntity({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get userId(): string {
    return this.props.user_id;
  }

  get subjectId(): string | null | undefined {
    return this.props.subject_id ?? null;
  }

  get title(): string {
    return this.props.title;
  }

  get status(): AsistantSessionStatus {
    return this.props.status;
  }

  get model(): string {
    return this.props.model;
  }

  get messageCount(): number {
    return this.props.message_count ?? 0;
  }

  get totalTokens(): number {
    return this.props.total_tokens ?? 0;
  }

  get lastMessageAt(): Date | null | undefined {
    return this.props.last_message_at ?? null;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  get updatedAt(): Date | undefined {
    return this.props.updated_at;
  }

  update(patch: Partial<AsistantSessionProps>): AsistantSessionEntity {
    return new AsistantSessionEntity({
      ...this.props,
      ...patch,
      updated_at: new Date(),
    });
  }

  toJSON(): AsistantSessionResponse {
    return {
      id: this.props.id!,
      user_id: this.props.user_id,
      subject_id: this.props.subject_id ?? null,
      title: this.props.title,
      status: this.props.status,
      model: this.props.model,
      message_count: this.props.message_count ?? 0,
      total_tokens: this.props.total_tokens ?? 0,
      last_message_at: this.props.last_message_at ?? null,
      created_at: this.props.created_at!,
      updated_at: this.props.updated_at!,
    };
  }
}
