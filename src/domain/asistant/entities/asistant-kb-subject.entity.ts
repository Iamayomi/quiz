import { AsistantKbSubjectProps, AsistantKbSubjectResponse } from "../interfaces";

export class AsistantKbSubjectEntity {
  private constructor(private readonly props: AsistantKbSubjectProps) {}

  static create(
    props: Omit<AsistantKbSubjectProps, "id" | "created_at" | "updated_at">
  ): AsistantKbSubjectEntity {
    const now = new Date();
    return new AsistantKbSubjectEntity({
      ...props,
      created_at: now,
      updated_at: now,
    });
  }

  static fromPersistence(props: AsistantKbSubjectProps): AsistantKbSubjectEntity {
    return new AsistantKbSubjectEntity({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get slug(): string {
    return this.props.slug;
  }

  get icon(): string | null | undefined {
    return this.props.icon ?? null;
  }

  get description(): string | null | undefined {
    return this.props.description ?? null;
  }

  get isActive(): boolean {
    return this.props.is_active;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  get updatedAt(): Date | undefined {
    return this.props.updated_at;
  }

  toJSON(): AsistantKbSubjectResponse {
    return {
      id: this.props.id!,
      name: this.props.name,
      slug: this.props.slug,
      icon: this.props.icon ?? null,
      description: this.props.description ?? null,
      is_active: this.props.is_active,
      created_at: this.props.created_at!,
      updated_at: this.props.updated_at!,
    };
  }
}
