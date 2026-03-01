import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import { RealtimeModule } from "@/infrastructure/realtime";
import {
  ReactToCommentUseCase,
  ReactToPostUseCase,
  RemoveCommentReactionUseCase,
  RemovePostReactionUseCase,
} from "../forum-reactions";

@Module({
  imports: [InfrastructureModule, RealtimeModule],
  providers: [
    ReactToPostUseCase,
    RemovePostReactionUseCase,
    ReactToCommentUseCase,
    RemoveCommentReactionUseCase,
  ],
  exports: [
    ReactToPostUseCase,
    RemovePostReactionUseCase,
    ReactToCommentUseCase,
    RemoveCommentReactionUseCase,
  ],
})
export class ForumReactionsModule {}
