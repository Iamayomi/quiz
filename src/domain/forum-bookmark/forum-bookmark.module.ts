import { Module } from "@nestjs/common";

import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import { RealtimeModule } from "@/infrastructure/realtime";
import {
  CreateForumBookmarkUseCase,
  DeleteForumBookmarkUseCase,
  GetForumBookmarksUseCase,
} from ".";

@Module({
  imports: [InfrastructureModule, RealtimeModule],
  providers: [
    CreateForumBookmarkUseCase,
    DeleteForumBookmarkUseCase,
    GetForumBookmarksUseCase,
  ],
  exports: [
    CreateForumBookmarkUseCase,
    DeleteForumBookmarkUseCase,
    GetForumBookmarksUseCase,
  ],
})
export class ForumBookmarkModule {}
