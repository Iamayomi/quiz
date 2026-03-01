import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import {
  AdminCreateChallengeUseCase,
  AdminDeleteChallengeUseCase,
  AdminGetChallengeUseCase,
  AdminGetChallengesUseCase,
  AdminUpdateChallengeUseCase,
  GetChallengesUseCase,
  GetUserChallengesUseCase,
  JoinChallengeUseCase,
} from "./use-cases";

@Module({
  imports: [InfrastructureModule],
  providers: [
    AdminCreateChallengeUseCase,
    AdminDeleteChallengeUseCase,
    AdminGetChallengeUseCase,
    AdminGetChallengesUseCase,
    AdminUpdateChallengeUseCase,
    GetChallengesUseCase,
    GetUserChallengesUseCase,
    JoinChallengeUseCase,
  ],
  exports: [
    AdminCreateChallengeUseCase,
    AdminDeleteChallengeUseCase,
    AdminGetChallengeUseCase,
    AdminGetChallengesUseCase,
    AdminUpdateChallengeUseCase,
    GetChallengesUseCase,
    GetUserChallengesUseCase,
    JoinChallengeUseCase,
  ],
})
export class GameChallengesModule {}
