import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import { GetGameProfileUseCase } from "./use-cases";

@Module({
  imports: [InfrastructureModule],
  providers: [GetGameProfileUseCase],
  exports: [GetGameProfileUseCase],
})
export class GameProfileModule {}
