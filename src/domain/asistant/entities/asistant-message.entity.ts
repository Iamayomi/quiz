import { AsistantMessageProps, AsistantMessageResponse } from "../interfaces";
import { AsistantMessageRole } from "@/common";

export class AsistantMessageEntity {
  private constructor(private readonly props: AsistantMessageProps) {}

  static create(
    props: Omit<AsistantMessageProps, "id" | "created_at">
  ): AsistantMessageEntity {
    return new AsistantMessageEntity({
      ...props,
      raw: props.raw ?? {},
      created_at: new Date(),
    });
  }

  static fromPersistence(props: AsistantMessageProps): AsistantMessageEntity {
    return new AsistantMessageEntity({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get sessionId(): string {
    return this.props.session_id;
  }

  get userId(): string | null | undefined {
    return this.props.user_id ?? null;
  }

  get role(): AsistantMessageRole {
    return this.props.role;
  }

  get content(): string {
    return this.props.content;
  }

  get raw(): Record<string, any> | undefined {
    return this.props.raw ?? {};
  }

  get model(): string | null | undefined {
    return this.props.model ?? null;
  }

  get tokens(): number | null | undefined {
    return this.props.tokens ?? null;
  }

  get latencyMs(): number | null | undefined {
    return this.props.latency_ms ?? null;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  toJSON(): AsistantMessageResponse {
    return {
      id: this.props.id!,
      session_id: this.props.session_id,
      user_id: this.props.user_id ?? null,
      role: this.props.role,
      content: this.props.content,
      raw: this.props.raw ?? {},
      model: this.props.model ?? null,
      tokens: this.props.tokens ?? null,
      latency_ms: this.props.latency_ms ?? null,
      created_at: this.props.created_at!,
    };
  }
}
