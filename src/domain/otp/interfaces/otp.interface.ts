import { OtpType, OtpStatus } from '../../../common/enums/otp.enum';

export interface OtpProps {
  id?: string;
  reference: string;
  otp: string;
  user_id: string;
  email: string;
  type: OtpType;
  status: OtpStatus;
  attempts: number;
  max_attempts: number;
  expires_at: Date;
  created_at: Date;
  updated_at: Date;
  verified_at?: Date;
}

// Use Case Interfaces
export interface StoreOtpRequest {
  reference: string;
  otp: string;
  userId: string;
  email: string;
  type?: OtpType;
  expiryMinutes?: number;
  maxAttempts?: number;
}

export interface VerifyOtpRequest {
  reference: string;
  providedOtp: string;
}

export interface VerifyOtpResponse {
  success: boolean;
  user_id?: string;
  email?: string;
  type?: OtpType;
  // Prefer enums for consistency: use OtpStatus.EXPIRED instead of string
  error?:
    | 'INVALID_REFERENCE'
    | OtpStatus.EXPIRED
    | 'INVALID_OTP'
    | 'TOO_MANY_ATTEMPTS';
}

export interface ValidateOtpReferenceRequest {
  reference: string;
}

export interface ValidateOtpReferenceResponse {
  isValid: boolean;
  remainingAttempts?: number;
}
