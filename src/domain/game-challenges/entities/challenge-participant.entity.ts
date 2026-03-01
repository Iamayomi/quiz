import {
  ChallengeParticipantProps,
  ChallengeParticipantSnapshotProps,
} from "../interfaces/challenge-participant.interface";

export class ChallengeParticipant {
  private constructor(private readonly props: ChallengeParticipantProps) {}

  static create(
    props: Omit<ChallengeParticipantProps, "id" | "created_at">
  ): ChallengeParticipant {
    const now = new Date();
    return new ChallengeParticipant({
      ...props,
      joined_at: props.joined_at ?? now,
      created_at: now,
    });
  }

  static fromPersistence(props: ChallengeParticipantProps): ChallengeParticipant {
    return new ChallengeParticipant({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get challengeId(): string {
    return this.props.challenge_id;
  }

  get userId(): string {
    return this.props.user_id;
  }

  get joinedAt(): Date {
    return this.props.joined_at;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  snapshot(): ChallengeParticipantSnapshotProps {
    return {
      id: this.props.id,
      challenge_id: this.props.challenge_id,
      user_id: this.props.user_id,
      joined_at: this.props.joined_at,
    };
  }

  toJSON(): ChallengeParticipantProps {
    return { ...this.props };
  }
}
