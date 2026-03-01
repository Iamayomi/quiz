import { Injectable } from "@nestjs/common";
import { XpTransactionRepository } from "@/infrastructure";
import { GetXpTransactionsDto } from "@/presentation/game/dtos";
import { StructuredLogger } from "@/common";
import { createInternalError, ResponseBuilder } from "@/common/responses";
import { GamePaginatedResponse, XpTransactionResponse } from "../interfaces";

@Injectable()
export class GetXpTransactionsUseCase {
  private readonly logger = new StructuredLogger(GetXpTransactionsUseCase.name);

  constructor(
    private readonly xpTransactionRepository: XpTransactionRepository
  ) {}

  async execute(
    payload: GetXpTransactionsDto & { user_id: string }
  ): Promise<GamePaginatedResponse<XpTransactionResponse>> {
    try {
      const userId = payload.user_id;
      this.logger.info("Executing Get Xp Transactions UseCase", {
        user_id: userId,
      });
      const result = await (async () => {
        return this.xpTransactionRepository.paginateByUserId(
          userId,
          payload.page,
          payload.limit
        );
      })();
      this.logger.info("Get Xp Transactions  executed successfully", {
        user_id: userId,
        total: result.total,
      });
      const items = result.items.map(item =>
        item.toJSON()
      ) as XpTransactionResponse[];
      return ResponseBuilder.success<
        GamePaginatedResponse<XpTransactionResponse>
      >(
        {
          items,
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
          hasNext: result.hasNext,
          hasPrev: result.hasPrev,
        },
        "XP transactions fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to execute Get Xp Transactions",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<
        GamePaginatedResponse<XpTransactionResponse>
      >(createInternalError("Failed to fetch XP transactions"));
    }
  }
}
