import { ForumCategoryProps, ForumCategorySnapshotProps } from "../interface";

export class ForumCategory {
  private constructor(private readonly props: ForumCategoryProps) { }

  static create(
    props: Omit<ForumCategoryProps, "id" | "created_at">
  ): ForumCategory {
    const now = new Date();
    return new ForumCategory({
      ...props,
      created_at: now,
    });
  }

  static fromPersistence(props: ForumCategoryProps): ForumCategory {
    return new ForumCategory({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get description(): string | undefined | null {
    return this.props.description;
  }

  get slug(): string {
    return this.props.slug;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  update(patch: Partial<ForumCategoryProps>): ForumCategory {
    return new ForumCategory({
      ...this.props,
      ...patch,
    });
  }

  snapshot(): ForumCategorySnapshotProps {
    return {
      id: this.props.id,
      name: this.props.name,
      description: this.props.description,
      slug: this.props.slug,
    };
  }

  toJSON(): ForumCategoryProps {
    return { ...this.props };
  }
}
