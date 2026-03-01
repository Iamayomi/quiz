export interface ChallengeParticipantSnapshotProps {
  id?: string;
  challenge_id: string;
  user_id: string;
  joined_at: Date;
}

export interface ChallengeParticipantProps extends ChallengeParticipantSnapshotProps {
  created_at?: Date;
}

export interface ChallengeParticipantResponse {
  id: string;
  challenge_id: string;
  user_id: string;
  joined_at: Date;
  created_at: Date;
}
