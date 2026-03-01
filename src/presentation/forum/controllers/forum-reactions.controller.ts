import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiExtraModels,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { ApiResponseDto, HttpUserId, Message } from "@/common";
import { BearerTokenGuard, RolesGuard } from "@/infrastructure/auth";
import {
  ReactToCommentUseCase,
  ReactToPostUseCase,
  RemoveCommentReactionUseCase,
  RemovePostReactionUseCase,
} from "@/domain/forum-reactions";
import {
  ReactToCommentDto,
  ReactToPostDto,
  RemoveCommentReactionDto,
  RemovePostReactionDto,
} from "../dtos";
import {
  ForumCommentReactionApiResponseDto,
  ForumCommentReactionResponseDto,
  ForumPostReactionApiResponseDto,
  ForumPostReactionResponseDto,
} from "../res";

@ApiTags("Forum Reactions")
@ApiExtraModels(
  ApiResponseDto,
  ForumPostReactionApiResponseDto,
  ForumPostReactionResponseDto,
  ForumCommentReactionApiResponseDto,
  ForumCommentReactionResponseDto
)
@Controller({ path: "forum", version: "1" })
@ApiBearerAuth("JWT-auth")
@UseGuards(BearerTokenGuard, RolesGuard)
export class ForumReactionsController {
  constructor(
    private readonly reactToPostUseCase: ReactToPostUseCase,
    private readonly removePostReactionUseCase: RemovePostReactionUseCase,
    private readonly reactToCommentUseCase: ReactToCommentUseCase,
    private readonly removeCommentReactionUseCase: RemoveCommentReactionUseCase
  ) {}

  @Message("Post reaction saved")
  @Post("posts/:post_id/reactions")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "React to post" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: ForumPostReactionApiResponseDto,
  })
  async reactToPost(
    @Param() params: RemovePostReactionDto,
    @Body() payload: ReactToPostDto,
    @HttpUserId() userId: string
  ) {
    return this.reactToPostUseCase.execute({
      ...payload,
      post_id: params.post_id,
      user_id: userId,
    });
  }

  @Message("Post reaction removed")
  @Delete("posts/:post_id/reactions")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Remove post reaction" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: ForumPostReactionApiResponseDto,
  })
  async removePostReaction(
    @Param() params: RemovePostReactionDto,
    @HttpUserId() userId: string
  ) {
    return this.removePostReactionUseCase.execute({
      ...params,
      user_id: userId,
    });
  }

  @Message("Comment reaction saved")
  @Post("comments/:comment_id/reactions")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "React to comment" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: ForumCommentReactionApiResponseDto,
  })
  async reactToComment(
    @Param() params: RemoveCommentReactionDto,
    @Body() payload: ReactToCommentDto,
    @HttpUserId() userId: string
  ) {
    return this.reactToCommentUseCase.execute({
      ...payload,
      comment_id: params.comment_id,
      user_id: userId,
    });
  }

  @Message("Comment reaction removed")
  @Delete("comments/:comment_id/reactions")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Remove comment reaction" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: ForumCommentReactionApiResponseDto,
  })
  async removeCommentReaction(
    @Param() params: RemoveCommentReactionDto,
    @HttpUserId() userId: string
  ) {
    return this.removeCommentReactionUseCase.execute({
      ...params,
      user_id: userId,
    });
  }
}
