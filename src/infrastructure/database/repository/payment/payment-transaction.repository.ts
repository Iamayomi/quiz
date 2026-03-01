import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import type { DrizzleDb } from "../../database.types";
import { eq } from "drizzle-orm";
import { BaseRepository, PaginateResult } from "../../base";
import { paymentTransactionsTable } from "@/infrastructure/database/schema";
import {
  PaymentTransaction,
  NewPaymentTransaction,
} from "../../types/payment/payment-transaction.types";
import { PaymentStatus } from "@/common";
import { sql } from "drizzle-orm";
import { PaymentTransactionEntity } from "@/domain/payment/entities";
import { PaymentTransactionProps } from "@/domain/payment/interfaces";

@Injectable()
export class PaymentTransactionRepository extends BaseRepository<
  typeof paymentTransactionsTable,
  PaymentTransaction,
  NewPaymentTransaction
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, paymentTransactionsTable);
  }

  private toEntity(
    row: PaymentTransaction | null
  ): PaymentTransactionEntity | null {
    if (!row) return null;
    const props: PaymentTransactionProps = {
      id: row.id,
      user_id: row.userId ?? null,
      subscription_id: row.subscriptionId ?? null,
      plan: row.plan ?? null,
      provider: row.provider,
      provider_reference: row.providerReference ?? null,
      merchant_reference: row.merchantReference ?? null,
      status: row.status,
      amount: Number(row.amount ?? 0),
      currency: row.currency,
      channel: row.channel ?? null,
      response_code: row.responseCode ?? null,
      response_message: row.responseMessage ?? null,
      raw_payload: row.rawPayload ?? {},
      paid_at: row.paidAt ?? null,
      created_at: row.createdAt,
      updated_at: row.updatedAt,
    };
    return PaymentTransactionEntity.fromPersistence(props);
  }

  private toUpdatePayload(
    patch: Partial<PaymentTransactionProps>
  ): Partial<NewPaymentTransaction> {
    const update: Partial<NewPaymentTransaction> = {};
    if (patch.user_id !== undefined) update.userId = patch.user_id;
    if (patch.subscription_id !== undefined)
      update.subscriptionId = patch.subscription_id;
    if (patch.plan !== undefined) update.plan = patch.plan;
    if (patch.provider !== undefined) update.provider = patch.provider;
    if (patch.provider_reference !== undefined)
      update.providerReference = patch.provider_reference;
    if (patch.merchant_reference !== undefined)
      update.merchantReference = patch.merchant_reference;
    if (patch.status !== undefined) update.status = patch.status;
    if (patch.amount !== undefined) update.amount = patch.amount as any;
    if (patch.currency !== undefined) update.currency = patch.currency;
    if (patch.channel !== undefined) update.channel = patch.channel;
    if (patch.response_code !== undefined)
      update.responseCode = patch.response_code;
    if (patch.response_message !== undefined)
      update.responseMessage = patch.response_message;
    if (patch.raw_payload !== undefined) update.rawPayload = patch.raw_payload;
    if (patch.paid_at !== undefined) update.paidAt = patch.paid_at;
    return update;
  }

  async findByMerchantReference(
    merchantReference: string
  ): Promise<PaymentTransactionEntity | null> {
    return this.toEntity(
      await this.findOne(
        eq(paymentTransactionsTable.merchantReference, merchantReference)
      )
    );
  }

  async findByProviderReference(
    providerReference: string
  ): Promise<PaymentTransactionEntity | null> {
    return this.toEntity(
      await this.findOne(
        eq(paymentTransactionsTable.providerReference, providerReference)
      )
    );
  }

  async listByUserId(
    userId: string,
    limit = 20
  ): Promise<PaymentTransactionEntity[]> {
    const rows = await this.findMany(
      eq(paymentTransactionsTable.userId, userId),
      {
        orderBy: [{ column: "createdAt", direction: "desc" }],
        limit,
      }
    );
    return rows.map(row => this.toEntity(row)!);
  }

  async countFailed(): Promise<number> {
    return this.count(
      eq(paymentTransactionsTable.status, PaymentStatus.FAILED)
    );
  }

  async getRevenueByChannel(): Promise<
    Array<{
      channel: string;
      total_revenue: number;
      total_transactions: number;
    }>
  > {
    const result = await this.db.execute(sql`
      SELECT
        COALESCE(channel, 'unknown') AS channel,
        COUNT(*)::int AS total_transactions,
        COALESCE(SUM(amount::numeric), 0) AS total_revenue
      FROM "payment_transactions"
      WHERE status = ${PaymentStatus.SUCCESS}
      GROUP BY COALESCE(channel, 'unknown')
      ORDER BY total_revenue DESC;
    `);

    return result.rows.map(row => ({
      channel: String((row as any).channel ?? "unknown"),
      total_transactions: Number((row as any).total_transactions ?? 0),
      total_revenue: Number(Number((row as any).total_revenue ?? 0).toFixed(2)),
    }));
  }

  async getRevenueTrend(params: {
    interval: "daily" | "weekly" | "monthly";
    from: Date;
    to: Date;
  }): Promise<
    Array<{ period: string; total_revenue: number; total_transactions: number }>
  > {
    const bucket =
      params.interval === "daily"
        ? "'day'"
        : params.interval === "weekly"
          ? "'week'"
          : "'month'";

    const result = await this.db.execute(sql`
      SELECT
        date_trunc(${sql.raw(bucket)}, COALESCE(paid_at, created_at))::date AS period,
        COUNT(*)::int AS total_transactions,
        COALESCE(SUM(amount::numeric), 0) AS total_revenue
      FROM "payment_transactions"
      WHERE status = ${PaymentStatus.SUCCESS}
        AND COALESCE(paid_at, created_at) >= ${params.from}
        AND COALESCE(paid_at, created_at) < ${params.to}
      GROUP BY period
      ORDER BY period ASC;
    `);

    return result.rows.map(row => ({
      period: String((row as any).period),
      total_transactions: Number((row as any).total_transactions ?? 0),
      total_revenue: Number(Number((row as any).total_revenue ?? 0).toFixed(2)),
    }));
  }

  async getPaymentIssuesSummary(params: {
    from?: Date;
    to?: Date;
  }): Promise<Array<{ issue: string; count: number }>> {
    const fromClause = params.from
      ? sql`AND created_at >= ${params.from}`
      : sql``;
    const toClause = params.to ? sql`AND created_at < ${params.to}` : sql``;

    const result = await this.db.execute(sql`
      SELECT
        CASE
          WHEN response_message ILIKE '%insufficient%' THEN 'insufficient_funds'
          WHEN response_message ILIKE '%declined%' THEN 'card_declined'
          WHEN response_message ILIKE '%timeout%' OR response_message ILIKE '%timed out%'
            THEN 'payment_timeout'
          ELSE 'other'
        END AS issue,
        COUNT(*)::int AS count
      FROM "payment_transactions"
      WHERE status = ${PaymentStatus.FAILED}
      ${fromClause}
      ${toClause}
      GROUP BY issue
      ORDER BY count DESC;
    `);

    return result.rows.map(row => ({
      issue: String((row as any).issue ?? "other"),
      count: Number((row as any).count ?? 0),
    }));
  }

  async createEntity(
    entity: PaymentTransactionEntity
  ): Promise<PaymentTransactionEntity> {
    const row = await super.create({
      userId: entity.userId ?? null,
      subscriptionId: entity.subscriptionId ?? null,
      plan: entity.plan ?? null,
      provider: entity.provider,
      providerReference: entity.providerReference ?? null,
      merchantReference: entity.merchantReference ?? null,
      status: entity.status,
      amount: entity.amount as any,
      currency: entity.currency,
      channel: entity.channel ?? null,
      responseCode: entity.responseCode ?? null,
      responseMessage: entity.responseMessage ?? null,
      rawPayload: entity.rawPayload ?? {},
      paidAt: entity.paidAt ?? null,
    });
    return this.toEntity(row)!;
  }

  async updateById(
    id: string | number,
    patch: Partial<PaymentTransactionProps>
  ): Promise<PaymentTransactionEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }

  async paginateEntities(
    options: {
      page?: number;
      limit?: number;
      where?: any;
      orderBy?: any;
    } = {}
  ): Promise<PaginateResult<PaymentTransactionEntity>> {
    const result = await super.paginate(options);
    return {
      ...result,
      items: result.items.map(item => this.toEntity(item)!),
    };
  }
}
