import {
  SubjectProps,
  SubjectResponse,
  SubjectSnapshotProps,
} from "../interfaces";

export class Subject {
  private constructor(private readonly props: SubjectProps) {}

  static create(
    props: Omit<SubjectProps, "id" | "created_at" | "updated_at">
  ): Subject {
    const now = new Date();
    return new Subject({
      ...props,
      created_at: now,
      updated_at: now,
    });
  }

  static fromPersistence(props: SubjectProps): Subject {
    return new Subject({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get subjectName(): string {
    return this.props.subject_name;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  get updatedAt(): Date | undefined {
    return this.props.updated_at;
  }

  update(patch: Partial<SubjectProps>): Subject {
    return new Subject({
      ...this.props,
      ...patch,
      updated_at: new Date(),
    });
  }

  snapshot(): SubjectSnapshotProps {
    return {
      id: this.props.id,
      subject_name: this.props.subject_name,
    };
  }

  toJSON(): SubjectResponse {
    return {
      id: this.props.id!,
      subject_name: this.props.subject_name,
      created_at: this.props.created_at!,
      updated_at: this.props.updated_at!,
    };
  }
}
