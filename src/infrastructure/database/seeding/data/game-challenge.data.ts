export interface ChallengeSeed {
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  xpMultiplier?: number;
  badgeName?: string;
  isActive?: boolean;
}

export const CHALLENGE_SEEDS: ChallengeSeed[] = [
  {
    title: "February Sprint",
    description: "Earn double XP in February",
    startDate: "2026-02-01",
    endDate: "2026-02-28",
    xpMultiplier: 1.5,
    badgeName: "Weekly Streak",
    isActive: true,
  },
  {
    title: "Quiz Marathon",
    description: "Complete 50 quizzes in a month",
    startDate: "2026-02-01",
    endDate: "2026-03-01",
    xpMultiplier: 2.0,
    badgeName: "Quiz Master",
    isActive: true,
  },
];
