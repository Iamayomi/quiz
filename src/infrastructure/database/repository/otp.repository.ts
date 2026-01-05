// src/repositories/otp.repository.ts

import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { and, eq, gte, lt, sql } from 'drizzle-orm';
import { Otp, NewOtp } from '../types';
import { otpCodesTable } from '../schema/otp.schema';
import { OtpStatus, StructuredLogger } from '@/common';


@Injectable()
export class OtpRepository {
  private readonly logger = new StructuredLogger(OtpRepository.name);

  constructor(@Inject('DRIZZLE') private db: NodePgDatabase<Record<string, unknown>>) { }

  /**
   * Create a new OTP record
   */
  async create(data: NewOtp): Promise<Otp> {
    this.logger.info('Creating OTP', { email: data.email, type: data.type });

    const [otp] = await this.db
      .insert(otpCodesTable)
      .values(data)
      .returning();

    return otp;
  }

  /**
   * Find active (not expired + pending) OTP by reference
   */
  async findActiveByReference(reference: string): Promise<Otp | null> {
    const otp = await this.db
      .select()
      .from(otpCodesTable)
      .where(
        and(
          eq(otpCodesTable.reference, reference),
          eq(otpCodesTable.status, OtpStatus.PENDING),
          gte(otpCodesTable.expiresAt, new Date()),
        ),
      )
      .limit(1);

    return otp[0] ?? null;
  }

  /**
   * Find latest active OTP for user + type
   */
  async findLatestActiveByUserAndType(userId: string, type: string): Promise<Otp | null> {
    const otp = await this.db
      .select()
      .from(otpCodesTable)
      .where(
        and(
          eq(otpCodesTable.userId, userId),
          // eq(otpCodesTable.type, type),
          eq(otpCodesTable.status, OtpStatus.PENDING),
          gte(otpCodesTable.expiresAt, new Date()),
        ),
      )
      .orderBy(sql`${otpCodesTable.createdAt} DESC`)
      .limit(1);

    return otp[0] ?? null;
  }

  /**
   * Verify OTP code
   */
  // async verify(reference: string, code: string): Promise<Otp> {
  //   const otp = await this.findActiveByReference(reference);

  //   if (!otp) {
  //     this.logger.warn('OTP verification failed - not found or expired', { reference });
  //     throw new BadRequestException('Invalid or expired OTP');
  //   }

  //   if (otp.otp !== code) {
  //     await this.incrementAttempts(otp.id);

  //     if (otp.attempts + 1 >= otp.maxAttempts) {
  //       await this.markAsFailed(otp.id);
  //       throw new BadRequestException('OTP expired due to too many attempts');
  //     }

  //     throw new BadRequestException('Incorrect OTP code');
  //   }

  //   // Success → mark as verified
  //   const [verified] = await this.db
  //     .update(otpCodesTable)
  //     .set({
  //       status: 'VERIFIED',
  //       verifiedAt: new Date(),
  //     })
  //     .where(eq(otpCodesTable.id, otp.id))
  //     .returning();

  //   this.logger.info('OTP verified successfully', {
  //     reference,
  //     userId: otp.userId,
  //     type: otp.type,
  //   });

  //   return verified;
  // }

  /**
  * Update OTP status
  */
  async updateOtpStatus(id: string): Promise<void> {
    await this.db
      .update(otpCodesTable)
      .set({
        status: OtpStatus.VERIFIED,
        verifiedAt: new Date(),
      })
      .where(eq(otpCodesTable.id, id))
      .returning();
  }

  /**
   * Increment attempt counter
   */
  async incrementAttempts(id: string): Promise<void> {
    await this.db
      .update(otpCodesTable)
      .set({
        attempts: sql`${otpCodesTable.attempts} + 1`,
      })
      .where(eq(otpCodesTable.id, id));
  }

  /**
   * Mark OTP as failed (too many attempts)
   */
  async markAsFailed(id: string): Promise<void> {
    await this.db
      .update(otpCodesTable)
      .set({
        status: OtpStatus.FAILED,
      })
      .where(eq(otpCodesTable.id, id));
  }

  /**
   * Expire old pending OTPs for a user + type (prevent spam)
   */
  async expirePrevious(userId: string, type: string): Promise<void> {
    await this.db
      .update(otpCodesTable)
      .set({
        status: OtpStatus.EXPIRED,
      })
      .where(
        and(
          eq(otpCodesTable.userId, userId),
          // eq(otpCodesTable.type, type),
          eq(otpCodesTable.status, OtpStatus.PENDING),
        ),
      );
  }

  /**
   * Cleanup expired OTPs (called by cron)
   */
  async cleanupExpired(): Promise<number> {
    const result = await this.db
      .delete(otpCodesTable)
      .where(
        and(
          lt(otpCodesTable.expiresAt, new Date()),
          eq(otpCodesTable.status, OtpStatus.PENDING),
        ),
      );

    const deletedCount = Number(result.rowCount);
    if (deletedCount > 0) {
      this.logger.info('Cleaned up expired OTPs', { count: deletedCount });
    }
    return deletedCount;
  }

  /**
   * Get OTP stats (admin)
   */
  async getStats() {
    const stats = await this.db
      .select({
        total: sql<number>`COUNT(*)`,
        pending: sql<number>`COUNT(*) FILTER (WHERE status = 'PENDING')`,
        verified: sql<number>`COUNT(*) FILTER (WHERE status = 'VERIFIED')`,
        failed: sql<number>`COUNT(*) FILTER (WHERE status = 'FAILED')`,
        expired: sql<number>`COUNT(*) FILTER (WHERE expires_at < NOW())`,
      })
      .from(otpCodesTable);

    return stats[0];
  }
}