import { Injectable } from "@nestjs/common";
import { UserXpRepository, XpTransactionRepository } from "@/infrastructure";
import { AdminAddXpDto } from "@/presentation/game/dtos";
import { StructuredLogger } from "@/common";
import {
  createBadRequestError,
  createInternalError,
  ResponseBuilder,
} from "@/common/responses";

import { UserXp } from "../entities/user-xp.entity";
import { XpTransaction } from "../entities/xp-transaction.entity";
import { AddXpTransactionResponse, XpTransactionResponse } from "../interfaces";

@Injectable()
export class AddXpTransactionUseCase {
  private readonly logger = new StructuredLogger(AddXpTransactionUseCase.name);

  constructor(
    private readonly xpTransactionRepository: XpTransactionRepository,
    private readonly userXpRepository: UserXpRepository
  ) {}

  async execute(payload: AdminAddXpDto): Promise<AddXpTransactionResponse> {
    try {
      this.logger.info("Executing Add Xp Transaction", {
        user_id: payload.user_id,
        source_type: payload.source_type,
        source_id: payload.source_id,
        xp_amount: payload.xp_amount,
      });

      if (payload.xp_amount <= 0) {
        this.logger.warn("Invalid XP amount", {
          user_id: payload.user_id,
          xp_amount: payload.xp_amount,
        });
        return ResponseBuilder.error<AddXpTransactionResponse>(
          createBadRequestError("XP amount must be greater than 0", "xp_amount")
        );
      }

      const existing = await this.userXpRepository.findByUserId(
        payload.user_id
      );

      let userXp =
        existing ??
        UserXp.create({
          user_id: payload.user_id,
          total_xp: 0,
          level: 1,
        });

      userXp = userXp.addXp(payload.xp_amount);

      await this.userXpRepository.upsertForUser(payload.user_id, {
        total_xp: userXp.totalXp,
        level: userXp.level,
      });

      const transactionEntity = XpTransaction.create({
        user_id: payload.user_id,
        source_type: payload.source_type,
        source_id: payload.source_id,
        xp_amount: payload.xp_amount,
      });

      const transaction =
        await this.xpTransactionRepository.createEntity(transactionEntity);

      this.logger.info("Add Xp Transaction executed successfully", {
        user_id: payload.user_id,
        total_xp: userXp.totalXp,
        level: userXp.level,
      });

      return ResponseBuilder.success<AddXpTransactionResponse>(
        {
          transaction: transaction.toJSON() as XpTransactionResponse,
          total_xp: userXp.totalXp,
          level: userXp.level,
        },
        "XP added successfully",
        201
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute Add Xp Transaction",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<AddXpTransactionResponse>(
        createInternalError("Failed to add XP")
      );
    }
  }
}
