import { LeaderboardPeriod } from "@/common";
import {
  LeaderboardProps,
  LeaderboardSnapshotProps,
} from "../interfaces/leaderboard.interface";

export class Leaderboard {
  private constructor(private readonly props: LeaderboardProps) {}

  static create(
    props: Omit<LeaderboardProps, "id" | "created_at">
  ): Leaderboard {
    const now = new Date();
    return new Leaderboard({
      ...props,
      generated_at: props.generated_at ?? now,
      created_at: now,
    });
  }

  static fromPersistence(props: LeaderboardProps): Leaderboard {
    return new Leaderboard({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get period(): LeaderboardPeriod {
    return this.props.period;
  }

  get generatedAt(): Date {
    return this.props.generated_at;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  snapshot(): LeaderboardSnapshotProps {
    return {
      id: this.props.id,
      period: this.props.period,
      generated_at: this.props.generated_at,
    };
  }

  toJSON(): LeaderboardProps {
    return { ...this.props };
  }
}
