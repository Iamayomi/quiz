export enum XpSourceType {
  TASK = "task",
  BADGE = "badge",
  CHALLENGE = "challenge",
  ADMIN = "admin",
}

export enum BadgeRarity {
  COMMON = "common",
  RARE = "rare",
  LEGENDARY = "legendary",
}

export enum BadgeConditionType {
  STREAK = "streak",
  QUIZ = "quiz",
  SCORE = "score",
  COMMUNITY = "community",
}

export enum TaskType {
  DAILY = "daily",
  WEEKLY = "weekly",
  MILESTONE = "milestone",
}

export enum LeaderboardPeriod {
  DAILY = "daily",
  WEEKLY = "weekly",
  MONTHLY = "monthly",
  ALL_TIME = "all_time",
}

export enum ActivityEventType {
  QUIZ_COMPLETED = "quiz_completed",
  BADGE_EARNED = "badge_earned",
  TASK_COMPLETED = "task_completed",
  FORUM_POST = "forum_post",
}
