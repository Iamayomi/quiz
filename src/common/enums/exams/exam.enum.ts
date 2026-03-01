export enum ExamType {
  MOCK = "mock",
  QUIZ = "quiz",
}

export enum ExamStatus {
  DRAFT = "DRAFT",
  SCHEDULED = "SCHEDULED",
  ONGOING = "ONGOING",
  COMPLETED = "COMPLETED",
  ARCHIVED = "ARCHIVED",
}

export enum ExamBoard {
  JAMB = "jamb",
  WEAC = "weac",
  BOTH = "both",
}

export enum ExamAudience {
  STUDENTS = "students",
  JAMB_STUDENTS = "jamb_students",
  WEAC_STUDENTS = "weac_students",
  PREMIUM_USERS = "premium_users",
}

export enum ExamDifficulty {
  EASY = "easy",
  MEDIUM = "medium",
  HARD = "hard",
}

export enum ExamPassPercentage {
  ZERO = "0",
  TWENTY_FIVE = "25",
  FIFTY = "50",
  SEVENTY_FIVE = "75",
  ONE_HUNDRED = "100",
}
