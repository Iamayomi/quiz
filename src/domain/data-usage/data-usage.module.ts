import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import { GetDataUsageSummaryUseCase, RecordDataUsageUseCase } from "./use-cases";

@Module({
  imports: [InfrastructureModule],
  providers: [RecordDataUsageUseCase, GetDataUsageSummaryUseCase],
  exports: [RecordDataUsageUseCase, GetDataUsageSummaryUseCase],
})
export class DataUsageModule {}
