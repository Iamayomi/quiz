import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import { RealtimeModule } from "@/infrastructure/realtime";
import {
  CreateForumCommentUseCase,
  DeleteForumCommentUseCase,
  GetForumCommentsUseCase,
  UpdateForumCommentUseCase,
} from "../forum-comments";

@Module({
  imports: [InfrastructureModule, RealtimeModule],
  providers: [
    CreateForumCommentUseCase,
    GetForumCommentsUseCase,
    UpdateForumCommentUseCase,
    DeleteForumCommentUseCase,
  ],
  exports: [
    CreateForumCommentUseCase,
    GetForumCommentsUseCase,
    UpdateForumCommentUseCase,
    DeleteForumCommentUseCase,
  ],
})
export class ForumCommentsModule {}
