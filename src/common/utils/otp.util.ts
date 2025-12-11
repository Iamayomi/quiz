import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { StructuredLogger } from '../logging/structured-logger';

/**
 * OTP Utilities
 * Generate and manage One-Time Passwords
 */
@Injectable()
export class OtpUtil {
  private readonly logger = new StructuredLogger(OtpUtil.name);
  constructor(private readonly configService: ConfigService) {}
  /**
   * Generate a 6-digit OTP
   */
  generate6DigitOtp(): string {
    const env =
      this.configService.get<string>('app.node_env') || process.env.NODE_ENV;
    const fixed = this.configService.get<string>('OTP_FIXED_CODE');
    const isNonProd = (env || 'development') !== 'production';

    // In non-production (dev, staging), use fixed OTP. Default to 123456 if not provided.
    if (isNonProd) {
      const code = fixed && /^\d{6}$/.test(fixed) ? fixed : '123456';
      return code;
    }

    // Production: generate random 6-digit OTP
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  /**
   * Generate OTP with custom length
   */
  generateOtp(length: number = 6): string {
    const min = Math.pow(10, length - 1);
    const max = Math.pow(10, length) - 1;
    return Math.floor(min + Math.random() * (max - min + 1)).toString();
  }

  /**
   * Generate OTP reference for tracking
   */
  generateOtpReference(
    email: string,
    type:
      | 'EMAIL_VERIFICATION'
      | 'LOGIN'
      | 'PASSWORD_RESET' = 'EMAIL_VERIFICATION',
  ): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 8);
    const emailHash = email.substring(0, 3);

    this.logger.info(
      `Generated OTP reference for ${email} of type ${type}`,
      { email, type },
    );
    return `otp_${type.toLowerCase()}_${emailHash}_${timestamp}_${random}`;
  }

  /**
   * Generate alphanumeric OTP (letters + numbers)
   */
  generateAlphanumericOtp(length: number = 6): string {
    const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }
}
