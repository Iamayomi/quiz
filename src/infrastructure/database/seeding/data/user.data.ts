/*
 * User seed data
 */
import { AuthProvider, DepartmentType, Role, UserStatus } from "@/common";

export interface UserSeed {
  email: string;
  fullName: string;
  username?: string;
  phone?: string;
  roles?: Role[];
  avatarUrl: string;
  password?: string;
  status?: UserStatus;
  isEmailVerified?: boolean;
  yearOfExams?: string;
  department?: DepartmentType;
  provider?: AuthProvider;
  providerId?: string;
  lastLoginAt?: Date;
}

export const USER_SEEDS: UserSeed[] = [
  {
    email: "admin@elevot.test",
    fullName: "Elevot Admin",
    username: "elevot_admin",
    roles: [Role.ADMIN, Role.ADMIN_PORTAL_ADMIN],
    avatarUrl: "https://api.dicebear.com/6.x/initials/svg?seed=EA",
    password: "Password123!",
    status: UserStatus.ACTIVE,
    isEmailVerified: true,
    department: DepartmentType.SCIENCE,
    provider: AuthProvider.EMAIL,
  },
  {
    email: "support@elevot.test",
    fullName: "Elevot Support",
    username: "elevot_support",
    roles: [Role.ADMIN, Role.ADMIN_PORTAL_SUPPORT],
    avatarUrl: "https://api.dicebear.com/6.x/initials/svg?seed=ES",
    password: "Password123!",
    status: UserStatus.ACTIVE,
    isEmailVerified: true,
    department: DepartmentType.ART,
    provider: AuthProvider.EMAIL,
  },
  {
    email: "student@elevot.test",
    fullName: "Amina Okafor",
    username: "amina_okafor",
    roles: [Role.USER, Role.STUDENT],
    avatarUrl: "https://api.dicebear.com/6.x/initials/svg?seed=AO",
    password: "Password123!",
    status: UserStatus.ACTIVE,
    isEmailVerified: true,
    yearOfExams: "2026",
    department: DepartmentType.SCIENCE,
    provider: AuthProvider.EMAIL,
  },
  {
    email: "pro.student@elevot.test",
    fullName: "Daniel Ibrahim",
    username: "daniel_ibrahim",
    roles: [Role.USER, Role.STUDENT],
    avatarUrl: "https://api.dicebear.com/6.x/initials/svg?seed=DI",
    password: "Password123!",
    status: UserStatus.ACTIVE,
    isEmailVerified: true,
    yearOfExams: "2026",
    department: DepartmentType.COMMERCIAL,
    provider: AuthProvider.EMAIL,
  },
  {
    email: "google.user@elevot.test",
    fullName: "Chioma Ade",
    username: "chioma_ade",
    roles: [Role.USER, Role.STUDENT],
    avatarUrl: "https://api.dicebear.com/6.x/initials/svg?seed=CA",
    status: UserStatus.ACTIVE,
    isEmailVerified: true,
    yearOfExams: "2026",
    department: DepartmentType.ART,
    provider: AuthProvider.GOOGLE,
    providerId: "google-oauth2|elevot-001",
  },
];
