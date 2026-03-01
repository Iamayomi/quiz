import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import { RealtimeModule } from "@/infrastructure/realtime";
import {
  CreateForumThreadUseCase,
  DeleteForumThreadUseCase,
  GetForumThreadUseCase,
  GetForumThreadsUseCase,
  ModerateForumThreadUseCase,
  UpdateForumThreadUseCase,
} from "../forum-threads";

@Module({
  imports: [InfrastructureModule, RealtimeModule],
  providers: [
    CreateForumThreadUseCase,
    GetForumThreadsUseCase,
    GetForumThreadUseCase,
    UpdateForumThreadUseCase,
    ModerateForumThreadUseCase,
    DeleteForumThreadUseCase,
  ],
  exports: [
    CreateForumThreadUseCase,
    GetForumThreadsUseCase,
    GetForumThreadUseCase,
    UpdateForumThreadUseCase,
    ModerateForumThreadUseCase,
    DeleteForumThreadUseCase,
  ],
})
export class ForumThreadsModule {}
