import { BadgeConditionType, BadgeRarity } from "@/common";

export interface BadgeSeed {
  name: string;
  description?: string;
  iconUrl?: string;
  rarity: BadgeRarity;
  conditionType: BadgeConditionType;
  conditionValue: number;
  isActive?: boolean;
}

export const BADGE_SEEDS: BadgeSeed[] = [
  {
    name: "First Steps",
    description: "Complete your first task",
    rarity: BadgeRarity.COMMON,
    conditionType: BadgeConditionType.COMMUNITY,
    conditionValue: 1,
  },
  {
    name: "Weekly Streak",
    description: "Maintain a 7-day streak",
    rarity: BadgeRarity.RARE,
    conditionType: BadgeConditionType.STREAK,
    conditionValue: 7,
  },
  {
    name: "Quiz Master",
    description: "Complete 20 quizzes",
    rarity: BadgeRarity.RARE,
    conditionType: BadgeConditionType.QUIZ,
    conditionValue: 20,
  },
  {
    name: "Legendary Scholar",
    description: "Score 90% or higher on 10 exams",
    rarity: BadgeRarity.LEGENDARY,
    conditionType: BadgeConditionType.SCORE,
    conditionValue: 10,
  },
];
