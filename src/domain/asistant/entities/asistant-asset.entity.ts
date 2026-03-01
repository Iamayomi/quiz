import { AsistantAssetProps, AsistantAssetResponse } from "../interfaces";
import { AsistantAssetType } from "@/common";

export class AsistantAssetEntity {
  private constructor(private readonly props: AsistantAssetProps) {}

  static create(
    props: Omit<AsistantAssetProps, "id" | "created_at">
  ): AsistantAssetEntity {
    return new AsistantAssetEntity({
      ...props,
      created_at: new Date(),
    });
  }

  static fromPersistence(props: AsistantAssetProps): AsistantAssetEntity {
    return new AsistantAssetEntity({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get sessionId(): string | null | undefined {
    return this.props.session_id ?? null;
  }

  get userId(): string {
    return this.props.user_id;
  }

  get type(): AsistantAssetType {
    return this.props.type;
  }

  get url(): string {
    return this.props.url;
  }

  get mimeType(): string | null | undefined {
    return this.props.mime_type ?? null;
  }

  get sizeBytes(): number | null | undefined {
    return this.props.size_bytes ?? null;
  }

  get originalName(): string | null | undefined {
    return this.props.original_name ?? null;
  }

  get provider(): string | null | undefined {
    return this.props.provider ?? null;
  }

  get providerId(): string | null | undefined {
    return this.props.provider_id ?? null;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  toJSON(): AsistantAssetResponse {
    return {
      id: this.props.id!,
      session_id: this.props.session_id ?? null,
      user_id: this.props.user_id,
      type: this.props.type,
      url: this.props.url,
      mime_type: this.props.mime_type ?? null,
      size_bytes: this.props.size_bytes ?? null,
      original_name: this.props.original_name ?? null,
      provider: this.props.provider ?? null,
      provider_id: this.props.provider_id ?? null,
      created_at: this.props.created_at!,
    };
  }
}
