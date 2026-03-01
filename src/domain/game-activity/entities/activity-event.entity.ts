import { ActivityEventType } from "@/common";
import {
  ActivityEventProps,
  ActivityEventSnapshotProps,
} from "../interfaces/activity-event.interface";

export class ActivityEvent {
  private constructor(private readonly props: ActivityEventProps) { }

  static create(
    props: Omit<ActivityEventProps, "id" | "created_at">
  ): ActivityEvent {
    const now = new Date();
    return new ActivityEvent({
      ...props,
      metadata: props.metadata ?? {},
      created_at: now,
    });
  }

  static fromPersistence(props: ActivityEventProps): ActivityEvent {
    return new ActivityEvent({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get userId(): string {
    return this.props.user_id;
  }

  get eventType(): ActivityEventType {
    return this.props.event_type;
  }

  get metadata(): Record<string, unknown> {
    return this.props.metadata;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  snapshot(): ActivityEventSnapshotProps {
    return {
      id: this.props.id,
      user_id: this.props.user_id,
      event_type: this.props.event_type,
      metadata: this.props.metadata,
    };
  }

  toJSON(): ActivityEventProps {
    return { ...this.props };
  }
}
