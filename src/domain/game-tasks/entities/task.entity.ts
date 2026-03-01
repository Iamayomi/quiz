import { TaskType } from "@/common";
import { TaskProps, TaskSnapshotProps } from "../interfaces/task.interface";

export class Task {
  private constructor(private readonly props: TaskProps) { }

  static create(
    props: Omit<TaskProps, "id" | "created_at" | "updated_at">
  ): Task {
    const now = new Date();
    return new Task({
      ...props,
      is_active: props.is_active ?? true,
      created_at: now,
      updated_at: now,
    });
  }

  static fromPersistence(props: TaskProps): Task {
    return new Task({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get title(): string {
    return this.props.title;
  }

  get taskType(): TaskType {
    return this.props.task_type;
  }

  get xpReward(): number {
    return this.props.xp_reward;
  }

  get isRepeatable(): boolean {
    return this.props.is_repeatable;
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

  update(patch: Partial<TaskProps>): Task {
    return new Task({
      ...this.props,
      ...patch,
      updated_at: new Date(),
    });
  }

  activate(): Task {
    return new Task({
      ...this.props,
      is_active: true,
      updated_at: new Date(),
    });
  }

  deactivate(): Task {
    return new Task({
      ...this.props,
      is_active: false,
      updated_at: new Date(),
    });
  }

  snapshot(): TaskSnapshotProps {
    return {
      id: this.props.id,
      title: this.props.title,
      task_type: this.props.task_type,
      xp_reward: this.props.xp_reward,
      is_repeatable: this.props.is_repeatable,
      is_active: this.props.is_active,
    };
  }

  toJSON(): TaskProps {
    return { ...this.props };
  }
}
