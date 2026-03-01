import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import { RealtimeModule } from "@/infrastructure/realtime";

import {
  CreateForumPostUseCase,
  DeleteForumPostUseCase,
  GetForumPostsUseCase,
  UpdateForumPostUseCase,
} from "../forum-post";

@Module({
  imports: [InfrastructureModule, RealtimeModule],
  providers: [
    CreateForumPostUseCase,
    GetForumPostsUseCase,
    UpdateForumPostUseCase,
    DeleteForumPostUseCase,
  ],
  exports: [
    CreateForumPostUseCase,
    GetForumPostsUseCase,
    UpdateForumPostUseCase,
    DeleteForumPostUseCase,
  ],
})
export class ForumPostModule {}
