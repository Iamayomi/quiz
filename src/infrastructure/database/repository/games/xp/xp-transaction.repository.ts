import { Inject, Injectable } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import { eq } from "drizzle-orm";
import { BaseRepository } from "@/infrastructure/database/base";
import { xpTransactionsTable } from "@/infrastructure/database/schema";
import {
  NewXpTransaction,
  XpTransaction as XpTransactionRow,
} from "@/infrastructure/database/types";
import { XpTransaction as XpTransactionEntity } from "@/domain/game-xp/entities/xp-transaction.entity";
import { XpTransactionProps } from "@/domain/game-xp/interfaces";
import { DrizzleDb } from "@/infrastructure/database/database.types";

@Injectable()
export class XpTransactionRepository extends BaseRepository<
  typeof xpTransactionsTable,
  XpTransactionRow,
  NewXpTransaction
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, xpTransactionsTable);
  }

  private toEntity(
    row: XpTransactionRow | null
  ): XpTransactionEntity | null {
    if (!row) return null;
    const props: XpTransactionProps = {
      id: row.id,
      user_id: row.userId,
      source_type: row.sourceType,
      source_id: row.sourceId,
      xp_amount: row.xpAmount,
      created_at: row.createdAt,
    };
    return XpTransactionEntity.fromPersistence(props);
  }

  private toUpdatePayload(
    patch: Partial<XpTransactionProps>
  ): Partial<NewXpTransaction> {
    const update: Partial<NewXpTransaction> = {};
    if (patch.user_id !== undefined) update.userId = patch.user_id;
    if (patch.source_type !== undefined) update.sourceType = patch.source_type;
    if (patch.source_id !== undefined) update.sourceId = patch.source_id;
    if (patch.xp_amount !== undefined) update.xpAmount = patch.xp_amount;
    return update;
  }

  async findById(id: string | number): Promise<XpTransactionEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async paginateByUserId(userId: string, page?: number, limit?: number) {
    const result = await super.paginate({
      page,
      limit,
      where: eq(xpTransactionsTable.userId, userId),
      orderBy: [{ column: "createdAt", direction: "desc" }],
    });
    return {
      ...result,
      items: result.items.map(row => this.toEntity(row)!),
    };
  }

  async createEntity(
    entity: XpTransactionEntity
  ): Promise<XpTransactionEntity> {
    const row = await super.create({
      userId: entity.userId,
      sourceType: entity.sourceType,
      sourceId: entity.sourceId,
      xpAmount: entity.xpAmount,
    });
    return this.toEntity(row)!;
  }

  async updateById(
    id: string | number,
    patch: Partial<XpTransactionProps>
  ): Promise<XpTransactionEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }
}
