import { User } from "@/infrastructure";

export interface AdminGetUsersResponse {
  users: User[];
  total_count: number;
  page: number;
  limit: number;
  total_pages: number;
  has_next_page: boolean;
  has_previous_page: boolean;
}

export interface AdminDeleteUserResponse {
  success: boolean;
  deleted_at: Date;
}

export interface AdminGetUserResponse {
  user: User;
}

export interface AdminUpdateUserResponse {
  user: User;
}

export interface SuperAdminUpdateUserResponse {
  user: User;
}

export interface AdminDashboardStatsResponse {
  active_subscriptions: number;
  total_students: number;
  exams_taken: number;
  exams_created: number;
}

export interface StudentDashboardStatsResponse {
  total_students: number;
  active_students: number;
  premium_users: number;
  suspended_students: number;
}
