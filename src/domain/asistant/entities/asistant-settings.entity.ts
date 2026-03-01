import { AsistantSettingsProps, AsistantSettingsResponse } from "../interfaces";

export class AsistantSettingsEntity {
  private constructor(private readonly props: AsistantSettingsProps) {}

  static create(
    props: Omit<AsistantSettingsProps, "id" | "created_at" | "updated_at">
  ): AsistantSettingsEntity {
    const now = new Date();
    return new AsistantSettingsEntity({
      ...props,
      created_at: now,
      updated_at: now,
    });
  }

  static fromPersistence(props: AsistantSettingsProps): AsistantSettingsEntity {
    return new AsistantSettingsEntity({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get userId(): string {
    return this.props.user_id;
  }

  get autoLearn(): boolean {
    return this.props.auto_learn;
  }

  get collectFeedback(): boolean {
    return this.props.collect_feedback;
  }

  get confidenceThreshold(): number {
    return this.props.confidence_threshold;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  get updatedAt(): Date | undefined {
    return this.props.updated_at;
  }

  update(patch: Partial<AsistantSettingsProps>): AsistantSettingsEntity {
    return new AsistantSettingsEntity({
      ...this.props,
      ...patch,
      updated_at: new Date(),
    });
  }

  toJSON(): AsistantSettingsResponse {
    return {
      id: this.props.id!,
      user_id: this.props.user_id,
      auto_learn: this.props.auto_learn,
      collect_feedback: this.props.collect_feedback,
      confidence_threshold: this.props.confidence_threshold,
      created_at: this.props.created_at!,
      updated_at: this.props.updated_at!,
    };
  }
}
