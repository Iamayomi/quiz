export interface UserTaskSnapshotProps {
  id?: string;
  user_id: string;
  task_id: string;
  completed: boolean;
  completed_at: Date | null;
}

export interface UserTaskProps extends UserTaskSnapshotProps {
  created_at?: Date;
  updated_at?: Date;
}

export interface UserTaskResponse {
  id: string;
  user_id: string;
  task_id: string;
  completed: boolean;
  completed_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface CompleteTaskResponse {
  task_id: string;
  completed_at: Date;
}
