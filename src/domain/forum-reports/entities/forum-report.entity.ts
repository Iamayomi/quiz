import { ForumReportStatus } from "@/common";
import { ForumReportProps, ForumReportSnapshotProps } from "../interfaces";

export class ForumReport {
  private constructor(private readonly props: ForumReportProps) {}

  static create(
    props: Omit<ForumReportProps, "id" | "created_at">
  ): ForumReport {
    const now = new Date();
    return new ForumReport({
      ...props,
      status: props.status ?? ForumReportStatus.OPEN,
      created_at: now,
    });
  }

  static fromPersistence(props: ForumReportProps): ForumReport {
    return new ForumReport({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get reportedBy(): string {
    return this.props.reported_by;
  }

  get postId(): string {
    return this.props.post_id;
  }

  get reason(): string {
    return this.props.reason;
  }

  get status(): ForumReportStatus {
    return this.props.status;
  }

  get resolvedBy(): string | undefined | null {
    return this.props.resolved_by;
  }

  get resolvedAt(): Date | undefined | null {
    return this.props.resolved_at;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  get isOpen(): boolean {
    return this.props.status === ForumReportStatus.OPEN;
  }

  get isResolved(): boolean {
    return this.props.status === ForumReportStatus.RESOLVED;
  }

  update(patch: Partial<ForumReportProps>): ForumReport {
    return new ForumReport({
      ...this.props,
      ...patch,
    });
  }

  resolve(resolvedById: string): ForumReport {
    return new ForumReport({
      ...this.props,
      status: ForumReportStatus.RESOLVED,
      resolved_by: resolvedById,
      resolved_at: new Date(),
    });
  }

  dismiss(resolvedById: string): ForumReport {
    return new ForumReport({
      ...this.props,
      status: ForumReportStatus.DISMISSED,
      resolved_by: resolvedById,
      resolved_at: new Date(),
    });
  }

  reopen(): ForumReport {
    return new ForumReport({
      ...this.props,
      status: ForumReportStatus.OPEN,
      resolved_by: null,
      resolved_at: null,
    });
  }

  snapshot(): ForumReportSnapshotProps {
    return {
      id: this.props.id,
      reported_by: this.props.reported_by,
      post_id: this.props.post_id,
      reason: this.props.reason,
      status: this.props.status,
      resolved_by: this.props.resolved_by,
      resolved_at: this.props.resolved_at,
    };
  }

  toJSON(): ForumReportProps {
    return { ...this.props };
  }
}
