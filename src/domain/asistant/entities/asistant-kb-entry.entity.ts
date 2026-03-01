import { AsistantKbEntryProps, AsistantKbEntryResponse } from "../interfaces";
import { AsistantKbEntryStatus } from "@/common";

export class AsistantKbEntryEntity {
  private constructor(private readonly props: AsistantKbEntryProps) {}

  static create(
    props: Omit<AsistantKbEntryProps, "id" | "created_at" | "updated_at">
  ): AsistantKbEntryEntity {
    const now = new Date();
    return new AsistantKbEntryEntity({
      ...props,
      tags: props.tags ?? [],
      status: props.status ?? AsistantKbEntryStatus.PUBLISHED,
      created_at: now,
      updated_at: now,
    });
  }

  static fromPersistence(props: AsistantKbEntryProps): AsistantKbEntryEntity {
    return new AsistantKbEntryEntity({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get subjectId(): string {
    return this.props.subject_id;
  }

  get createdBy(): string | null | undefined {
    return this.props.created_by ?? null;
  }

  get title(): string {
    return this.props.title;
  }

  get content(): string {
    return this.props.content;
  }

  get tags(): string[] {
    return this.props.tags ?? [];
  }

  get source(): string | null | undefined {
    return this.props.source ?? null;
  }

  get status(): AsistantKbEntryStatus {
    return this.props.status;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  get updatedAt(): Date | undefined {
    return this.props.updated_at;
  }

  toJSON(): AsistantKbEntryResponse {
    return {
      id: this.props.id!,
      subject_id: this.props.subject_id,
      created_by: this.props.created_by ?? null,
      title: this.props.title,
      content: this.props.content,
      tags: this.props.tags ?? [],
      source: this.props.source ?? null,
      status: this.props.status,
      created_at: this.props.created_at!,
      updated_at: this.props.updated_at!,
    };
  }
}
