import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import {
  AdminCreateBadgeUseCase,
  AdminDeleteBadgeUseCase,
  AdminGetBadgeUseCase,
  AdminGetBadgesUseCase,
  AdminUpdateBadgeUseCase,
  GetBadgeProgressUseCase,
  GetBadgesUseCase,
  GetUserBadgesUseCase,
} from "./use-cases";

@Module({
  imports: [InfrastructureModule],
  providers: [
    AdminCreateBadgeUseCase,
    AdminDeleteBadgeUseCase,
    AdminGetBadgeUseCase,
    AdminGetBadgesUseCase,
    AdminUpdateBadgeUseCase,
    GetBadgeProgressUseCase,
    GetBadgesUseCase,
    GetUserBadgesUseCase,
  ],
  exports: [
    AdminCreateBadgeUseCase,
    AdminDeleteBadgeUseCase,
    AdminGetBadgeUseCase,
    AdminGetBadgesUseCase,
    AdminUpdateBadgeUseCase,
    GetBadgeProgressUseCase,
    GetBadgesUseCase,
    GetUserBadgesUseCase,
  ],
})
export class GameBadgeModule {}
