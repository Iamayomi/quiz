import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import {
  AddXpTransactionUseCase,
  GetUserXpUseCase,
  GetXpTransactionsUseCase,
} from "./use-cases";

@Module({
  imports: [InfrastructureModule],
  providers: [
    AddXpTransactionUseCase,
    GetUserXpUseCase,
    GetXpTransactionsUseCase,
  ],
  exports: [
    AddXpTransactionUseCase,
    GetUserXpUseCase,
    GetXpTransactionsUseCase,
  ],
})
export class GameXpModule {}
