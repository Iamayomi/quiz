import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import type { DrizzleDb } from "../../database.types";
import { and, eq, gte, lt, sql } from "drizzle-orm";
import { Otp, NewOtp } from "../../types";
import { otpCodesTable } from "@/infrastructure/database/schema";
import { OtpStatus, OtpType } from "@/common";
import { BaseRepository } from "../../base";

@Injectable()
export class OtpRepository extends BaseRepository<
  typeof otpCodesTable,
  Otp,
  NewOtp
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, otpCodesTable);
  }

  /**
   * Find active (not expired + pending) OTP by reference
   */
  async findActiveByReference(reference: string): Promise<Otp | null> {
    return this.findOne(
      and(
        eq(otpCodesTable.reference, reference),
        eq(otpCodesTable.status, OtpStatus.PENDING),
        gte(otpCodesTable.expiresAt, new Date())
      )
    );
  }

  /**
   * Find latest active OTP for user + type
   */
  async findLatestActiveByUserAndType(
    userId: string,
    type: OtpType
  ): Promise<Otp | null> {
    const items = await this.findMany(
      and(
        eq(otpCodesTable.userId, userId),
        eq(otpCodesTable.type, type),
        eq(otpCodesTable.status, OtpStatus.PENDING),
        gte(otpCodesTable.expiresAt, new Date())
      ),
      {
        orderBy: [{ column: "createdAt", direction: "desc" }],
        limit: 1,
      }
    );

    return items[0] ?? null;
  }

  /**
   * Update OTP status
   */
  async updateOtpStatus(id: string): Promise<void> {
    await this.updateById(id, {
      status: OtpStatus.VERIFIED,
      verifiedAt: new Date(),
    });
  }

  /**
   * Increment attempt counter
   */
  async incrementAttempts(id: string): Promise<void> {
    await this.updateById(id, {
      attempts: sql`${otpCodesTable.attempts} + 1`,
    });
  }

  /**
   * Mark OTP as failed (too many attempts)
   */
  async markAsFailed(id: string): Promise<void> {
    await this.updateById(id, {
      status: OtpStatus.FAILED,
    });
  }

  /**
   * Expire old pending OTPs for a user + type (prevent spam)
   */
  async expirePrevious(userId: string, type: OtpType): Promise<void> {
    await this.updateWhere(
      and(
        eq(otpCodesTable.userId, userId),
        eq(otpCodesTable.type, type),
        eq(otpCodesTable.status, OtpStatus.PENDING)
      ),
      {
        status: OtpStatus.EXPIRED,
      }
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
          eq(otpCodesTable.status, OtpStatus.PENDING)
        )
      );
    return Number(result.rowCount);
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
