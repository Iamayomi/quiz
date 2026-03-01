import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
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
  CreateForumCommentUseCase,
  DeleteForumCommentUseCase,
  GetForumCommentsUseCase,
  UpdateForumCommentUseCase,
} from "@/domain/forum-comments";
import {
  CreateForumCommentDto,
  DeleteForumCommentDto,
  DeleteForumPostDto,
  GetForumCommentsDto,
  UpdateForumCommentDto,
} from "../dtos";
import {
  ForumCommentApiResponseDto,
  ForumCommentResponseDto,
  PaginatedForumCommentsApiResponseDto,
  PaginatedForumCommentsResponseDto,
} from "../res";

@ApiTags("Forum Comments")
@ApiExtraModels(
  ApiResponseDto,
  ForumCommentApiResponseDto,
  ForumCommentResponseDto,
  PaginatedForumCommentsApiResponseDto,
  PaginatedForumCommentsResponseDto
)
@Controller({ path: "forum", version: "1" })
@ApiBearerAuth("JWT-auth")
@UseGuards(BearerTokenGuard, RolesGuard)
export class ForumCommentsController {
  constructor(
    private readonly createForumCommentUseCase: CreateForumCommentUseCase,
    private readonly getForumCommentsUseCase: GetForumCommentsUseCase,
    private readonly updateForumCommentUseCase: UpdateForumCommentUseCase,
    private readonly deleteForumCommentUseCase: DeleteForumCommentUseCase
  ) {}

  @Message("Forum comment created successfully")
  @Post("posts/:post_id/comments")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Create forum comment" })
  @ApiResponse({
    status: HttpStatus.CREATED,
    type: ForumCommentApiResponseDto,
  })
  async createComment(
    @Param() params: DeleteForumPostDto,
    @Body() payload: CreateForumCommentDto,
    @HttpUserId() userId: string
  ) {
    return this.createForumCommentUseCase.execute({
      ...payload,
      post_id: params.post_id,
      user_id: userId,
    });
  }

  @Message("Forum comments fetched successfully")
  @Get("posts/:post_id/comments")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "List forum comments" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: PaginatedForumCommentsApiResponseDto,
  })
  async getComments(
    @Param() params: DeleteForumPostDto,
    @Query() query: GetForumCommentsDto
  ) {
    return this.getForumCommentsUseCase.execute({
      ...query,
      post_id: params.post_id,
    });
  }

  @Message("Forum comment updated successfully")
  @Patch("comments/:comment_id")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Update forum comment" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: ForumCommentApiResponseDto,
  })
  async updateComment(
    @Param() params: DeleteForumCommentDto,
    @Body() payload: UpdateForumCommentDto,
    @HttpUserId() userId: string
  ) {
    return this.updateForumCommentUseCase.execute({
      ...payload,
      comment_id: params.comment_id,
      user_id: userId,
    });
  }

  @Message("Forum comment deleted successfully")
  @Delete("comments/:comment_id")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Delete forum comment" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: ForumCommentApiResponseDto,
  })
  async deleteComment(
    @Param() params: DeleteForumCommentDto,
    @HttpUserId() userId: string
  ) {
    return this.deleteForumCommentUseCase.execute({
      ...params,
      user_id: userId,
    });
  }
}
