import {
  LeaderboardEntryProps,
  LeaderboardEntrySnapshotProps,
} from "../interfaces/leaderboard-entry.interface";

export class LeaderboardEntry {
  private constructor(private readonly props: LeaderboardEntryProps) {}

  static create(
    props: Omit<LeaderboardEntryProps, "id" | "created_at">
  ): LeaderboardEntry {
    const now = new Date();
    return new LeaderboardEntry({
      ...props,
      created_at: now,
    });
  }

  static fromPersistence(props: LeaderboardEntryProps): LeaderboardEntry {
    return new LeaderboardEntry({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get leaderboardId(): string {
    return this.props.leaderboard_id;
  }

  get userId(): string {
    return this.props.user_id;
  }

  get rank(): number {
    return this.props.rank;
  }

  get xp(): number {
    return this.props.xp;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  snapshot(): LeaderboardEntrySnapshotProps {
    return {
      id: this.props.id,
      leaderboard_id: this.props.leaderboard_id,
      user_id: this.props.user_id,
      rank: this.props.rank,
      xp: this.props.xp,
    };
  }

  toJSON(): LeaderboardEntryProps {
    return { ...this.props };
  }
}
