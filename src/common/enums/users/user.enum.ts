export enum UserStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  SUSPENDED = "suspended",
  PENDING_VERIFICATION = "pending_verification",
  INVITED = "invited",
  PASSWORD_SET = "password_set",
  DELETED = "deleted",
}

export enum UserRole {
  USER = "user",
  STUDENT = "student",
  ADMIN = "admin",
}

export enum Role {
  USER = "user",
  STUDENT = "student",
  ADMIN = "admin",
  SYSTEM_ADMIN = "system_admin",
  ADMIN_PORTAL_ADMIN = "admin_portal_admin",
  ADMIN_PORTAL_SUPPORT = "admin_portal_support",
}

export enum AdminPortalRole {
  ADMIN = "admin",
  SUPPORT = "support",
}

export const isUserActive = (status: UserStatus): boolean => {
  return status === UserStatus.ACTIVE;
};

export const canUserLogin = (status: UserStatus): boolean => {
  return (
    status === UserStatus.ACTIVE ||
    status === UserStatus.INVITED ||
    status === UserStatus.PENDING_VERIFICATION ||
    status === UserStatus.PASSWORD_SET
  );
};
