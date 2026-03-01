import type { Appearance, NotificationSettings, LanguageOptions } from "@/common";
import type {
  AuthProvider,
  DataUsageFeature,
  DepartmentType,
  Role,
  UserStatus,
} from "@/common";
import type { PaymentTransactionResponse } from "@/domain/payment/interfaces";

export interface UserSnapshotProps {
  id?: string;
  email: string;
  full_name: string;
  username?: string | null;
  phone?: string | null;
  roles: Role[];
  avatar_url: string | null;
  password_hash?: string | null;
  is_email_verified: boolean;
  status: UserStatus;
  year_of_exams?: string | null;
  department?: DepartmentType | null;
  provider: AuthProvider;
  provider_id?: string | null;
  language: LanguageOptions;
  appearance?: Appearance | null;
  notification?: NotificationSettings | null;
  is_subscribed: boolean;
  last_login_at?: Date | null;
}

export interface UserProps extends UserSnapshotProps {
  deleted_at?: Date | null;
  created_at?: Date;
  updated_at?: Date;
}

export interface UserResponse {
  id: string;
  email: string;
  full_name: string;
  username?: string | null;
  phone?: string | null;
  roles: Role[];
  avatar_url: string | null;
  is_email_verified: boolean;
  status: UserStatus;
  year_of_exams?: string | null;
  department?: DepartmentType | null;
  provider: AuthProvider;
  provider_id?: string | null;
  language: LanguageOptions;
  appearance?: Appearance | null;
  notification?: NotificationSettings | null;
  is_subscribed: boolean;
  last_login_at?: Date | null;
  deleted_at?: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface CreateUserInput {
  email: string;
  fullName: string;
  passwordHash?: string;
  username?: string;
  phone?: string;
  yearOfExams?: string;
  department?: DepartmentType;
  language?: LanguageOptions;
  provider?: AuthProvider;
  providerId?: string;
  isEmailVerified?: boolean;
}

export interface GetUsersByRoleRequest {
  role: Role;
  page?: number;
  limit?: number;
  include_deleted?: boolean;
}

export interface GetUsersByRoleResponse {
  users: UserResponse[];
  total_count: number;
  page: number;
  limit: number;
  total_pages: number;
  has_next_page: boolean;
  has_previous_page: boolean;
  request?: GetUsersByRoleRequest;
}

export interface UserProgressStats {
  tests_taken: number;
  avg_score_percent: number;
  study_streak_days: number;
  forum_posts: number;
  overall_progress_percent: number;
  subject_overview: SubjectOverview[];
}

export interface SubjectOverview {
  subject_id: string;
  subject_name: string;
  tests_taken: number;
  avg_score_percent: number;
  overall_progress_percent: number;
}

export interface UserDataUsageSummary {
  user_id: string;
  device_id: string | null;
  month: {
    year: number;
    month: number;
    label: string;
  };
  totals: {
    total_bytes: number;
    download_bytes: number;
    upload_bytes: number;
  };
  history_last_days: Array<{
    date: string;
    label: string;
    bytes: number;
  }>;
  usage_by_feature: Array<{
    feature: DataUsageFeature;
    bytes: number;
    percent: number;
  }>;
  request: {
    month?: string;
    device_id?: string;
    days?: number;
    user_id?: string;
  };
}

export interface DeleteUserResponse {
  success: boolean;
  deleted_at: Date;
}

export interface GetUserResponse {
  user: UserResponse;
  is_subscribed: boolean;
  progress: UserProgressStats;
  data_usage: UserDataUsageSummary;
  transaction_history: PaymentTransactionResponse[];
}

export interface UpdateUserAvatarResponse {
  success: boolean;
  avatar_url: string;
  updated_at: Date;
}

export interface UpdateUserResponse {
  success: boolean;
  updated_at: Date;
  user: UserResponse;
  is_subscribed?: boolean;
  progress?: UserProgressStats;
}
