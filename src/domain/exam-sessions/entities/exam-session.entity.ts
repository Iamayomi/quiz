import {
  ExamSessionProps,
  ExamSessionResponse,
  ExamSessionSnapshotProps,
} from "../interfaces";

export class ExamSession {
  private constructor(private readonly props: ExamSessionProps) {}

  static create(
    props: Omit<ExamSessionProps, "id" | "created_at">
  ): ExamSession {
    return new ExamSession({
      ...props,
      created_at: new Date(),
    });
  }

  static fromPersistence(props: ExamSessionProps): ExamSession {
    return new ExamSession({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get userId(): string {
    return this.props.user_id;
  }

  get examId(): string | null | undefined {
    return this.props.exam_id ?? null;
  }

  get startedAt(): Date {
    return this.props.started_at;
  }

  get finishedAt(): Date | null | undefined {
    return this.props.finished_at ?? null;
  }

  get durationSeconds(): number {
    return this.props.duration_seconds;
  }

  get status() {
    return this.props.status;
  }

  get score(): number | null {
    return this.props.score ?? null;
  }

  get progress() {
    return this.props.progress;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  update(patch: Partial<ExamSessionProps>): ExamSession {
    return new ExamSession({
      ...this.props,
      ...patch,
    });
  }

  snapshot(): ExamSessionSnapshotProps {
    return {
      id: this.props.id,
      user_id: this.props.user_id,
      exam_id: this.props.exam_id ?? null,
      started_at: this.props.started_at,
      finished_at: this.props.finished_at ?? null,
      duration_seconds: this.props.duration_seconds,
      status: this.props.status,
      score: this.props.score ?? null,
      progress: this.props.progress,
    };
  }

  toJSON(): ExamSessionResponse {
    return {
      id: this.props.id!,
      user_id: this.props.user_id,
      exam_id: this.props.exam_id ?? null,
      started_at: this.props.started_at,
      finished_at: this.props.finished_at ?? null,
      duration_seconds: this.props.duration_seconds,
      status: this.props.status,
      score: this.props.score ?? null,
      progress: this.props.progress,
      created_at: this.props.created_at!,
    };
  }
}
