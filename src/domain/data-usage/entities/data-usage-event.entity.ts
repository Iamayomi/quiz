import {
  DataUsageEventProps,
  DataUsageEventResponse,
  DataUsageEventSnapshotProps,
} from "../interfaces";

export class DataUsageEvent {
  private constructor(private readonly props: DataUsageEventProps) {}

  static create(
    props: Omit<DataUsageEventProps, "id" | "created_at">
  ): DataUsageEvent {
    const now = new Date();
    return new DataUsageEvent({
      ...props,
      created_at: now,
    });
  }

  static fromPersistence(props: DataUsageEventProps): DataUsageEvent {
    return new DataUsageEvent({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get userId(): string {
    return this.props.user_id;
  }

  get deviceId(): string {
    return this.props.device_id;
  }

  get feature() {
    return this.props.feature;
  }

  get direction() {
    return this.props.direction;
  }

  get bytes(): number {
    return this.props.bytes;
  }

  get occurredAt(): Date {
    return this.props.occurred_at;
  }

  get meta(): Record<string, any> | undefined {
    return this.props.meta;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  snapshot(): DataUsageEventSnapshotProps {
    return {
      id: this.props.id,
      user_id: this.props.user_id,
      device_id: this.props.device_id,
      feature: this.props.feature,
      direction: this.props.direction,
      bytes: this.props.bytes,
      occurred_at: this.props.occurred_at,
      meta: this.props.meta ?? {},
    };
  }

  toJSON(): DataUsageEventResponse {
    return {
      id: this.props.id!,
      user_id: this.props.user_id,
      device_id: this.props.device_id,
      feature: this.props.feature,
      direction: this.props.direction,
      bytes: this.props.bytes,
      occurred_at: this.props.occurred_at,
      meta: this.props.meta ?? {},
      created_at: this.props.created_at!,
    };
  }
}
