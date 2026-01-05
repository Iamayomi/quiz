export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  PENDING_VERIFICATION = 'pending_verification',
  INVITED = 'invited',
  PASSWORD_SET = 'password_set',
  DELETED = 'deleted',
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
