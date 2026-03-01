import { TaskType } from "@/common";

export interface TaskSeed {
  title: string;
  taskType: TaskType;
  xpReward: number;
  isRepeatable?: boolean;
  isActive?: boolean;
}

export const TASK_SEEDS: TaskSeed[] = [
  {
    title: "Complete 1 quiz today",
    taskType: TaskType.DAILY,
    xpReward: 25,
    isRepeatable: true,
  },
  {
    title: "Post once in the forum",
    taskType: TaskType.DAILY,
    xpReward: 15,
    isRepeatable: true,
  },
  {
    title: "Study 5 subjects this week",
    taskType: TaskType.WEEKLY,
    xpReward: 100,
  },
  {
    title: "Finish 10 quizzes",
    taskType: TaskType.MILESTONE,
    xpReward: 200,
    isRepeatable: false,
  },
];
