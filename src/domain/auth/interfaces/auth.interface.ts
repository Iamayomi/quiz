import type { UserResponse } from "@/domain/user/interfaces";
import type { SessionData } from "@/infrastructure/auth/session/session.service";

export interface AppleSigninResponse {
  user: UserResponse;
  tokens: {
    access_token: string;
    refresh_token: string;
    expires_at: string;
    token_type: string;
  };
  session: SessionData;
}

export interface GoogleSigninResponse {
  user: UserResponse;
  tokens: {
    access_token: string;
    refresh_token: string;
    expires_at: string;
    token_type: string;
  };
  session: SessionData;
}

export interface ChangePasswordResponse {
  success: boolean;
  updated_at: Date;
}

export interface ForgotPasswordResponse {
  reset_reference: string;
  reset_token_sent_at: Date;
}

export interface LoginResponse {
  user: UserResponse;
  tokens?: {
    access_token: string;
    refresh_token: string;
    expires_at: string;
    token_type: string;
  };
  session?: SessionData;
  otp_required: boolean;
  otp_reference: string | null;
  requires_password_change?: boolean;
}

export interface LogoutResponse {
  user_id: string;
  session_id?: string;
  revoke_all_sessions?: boolean;
}

export interface RefreshTokenResponse {
  tokens: {
    access_token: string;
    refresh_token: string;
    token_type: string;
    expires_at: string;
  };
  refreshed_at: Date;
  revoked_at: Date;
}

export interface RegisterResponse {
  user: UserResponse;
  email_verification_required: boolean;
  verification_reference: string;
}

export interface ResendVerificationResponse {
  verification_reference: string;
  verification_sent_at: Date;
}

export interface ResetPasswordResponse {
  reset_at: Date;
}

export interface RevokeSessionResponse {
  revoked_at: Date;
}

export interface ValidateTokenResponse {
  valid: boolean;
  user?: UserResponse;
  session?: SessionData;
}

export interface VerifyOtpResponse {
  verified: boolean;
  verified_at: Date;
  user: UserResponse;
  tokens?: {
    access_token: string;
    refresh_token: string;
    expires_at: string;
    token_type: string;
  };
  session?: SessionData;
  reset_password_reference?: string;
}
