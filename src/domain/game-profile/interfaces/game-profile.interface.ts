import { BadgeResponse } from "@/domain/game-badge/interfaces";
import { ChallengeResponse } from "@/domain/game-challenges/interfaces";
import { TaskResponse } from "@/domain/game-tasks/interfaces";
import { UserStreakResponse } from "@/domain/game-activity/interfaces";
import { UserXpResponse } from "@/domain/game-xp/interfaces";

export interface GameProfileResponse {
  xp: UserXpResponse;
  streak: UserStreakResponse;
  badges: BadgeResponse[];
  tasks: TaskResponse[];
  challenges: ChallengeResponse[];
}
