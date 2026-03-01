import {
  UserTaskProps,
  UserTaskSnapshotProps,
} from "../interfaces/user-task.interface";

export class UserTask {
  private constructor(private readonly props: UserTaskProps) {}

  static create(
    props: Omit<UserTaskProps, "id" | "created_at" | "updated_at">
  ): UserTask {
    const now = new Date();
    return new UserTask({
      ...props,
      completed: props.completed ?? false,
      completed_at: props.completed_at ?? null,
      created_at: now,
      updated_at: now,
    });
  }

  static fromPersistence(props: UserTaskProps): UserTask {
    return new UserTask({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get userId(): string {
    return this.props.user_id;
  }

  get taskId(): string {
    return this.props.task_id;
  }

  get completed(): boolean {
    return this.props.completed;
  }

  get completedAt(): Date | null {
    return this.props.completed_at;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  get updatedAt(): Date | undefined {
    return this.props.updated_at;
  }

  update(patch: Partial<UserTaskProps>): UserTask {
    return new UserTask({
      ...this.props,
      ...patch,
      updated_at: new Date(),
    });
  }

  markCompleted(date: Date): UserTask {
    return this.update({
      completed: true,
      completed_at: date,
    });
  }

  snapshot(): UserTaskSnapshotProps {
    return {
      id: this.props.id,
      user_id: this.props.user_id,
      task_id: this.props.task_id,
      completed: this.props.completed,
      completed_at: this.props.completed_at,
    };
  }

  toJSON(): UserTaskProps {
    return { ...this.props };
  }
}
