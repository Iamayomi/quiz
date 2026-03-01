import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import {
  AdminGetForumModerationStatsUseCase,
  AdminGetForumPostsUseCase,
  AdminGetForumStatsUseCase,
  AdminGetForumTopContributorsUseCase,
} from "../forum-stats";

@Module({
  imports: [InfrastructureModule],
  providers: [
    AdminGetForumStatsUseCase,
    AdminGetForumPostsUseCase,
    AdminGetForumTopContributorsUseCase,
    AdminGetForumModerationStatsUseCase,
  ],
  exports: [
    AdminGetForumStatsUseCase,
    AdminGetForumPostsUseCase,
    AdminGetForumTopContributorsUseCase,
    AdminGetForumModerationStatsUseCase,
  ],
})
export class ForumStatsModule {}
