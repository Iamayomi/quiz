import { TaskType } from "@/common";

export interface TaskSnapshotProps {
  id?: string;
  title: string;
  task_type: TaskType;
  xp_reward: number;
  is_repeatable: boolean;
  is_active: boolean;
}

export interface TaskProps extends TaskSnapshotProps {
  created_at?: Date;
  updated_at?: Date;
}

export interface TaskResponse {
  id: string;
  title: string;
  task_type: TaskType;
  xp_reward: number;
  is_repeatable: boolean;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}
