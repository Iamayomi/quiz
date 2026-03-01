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
import { AdminGetForumPostsUseCase } from "@/domain/forum-stats";
import {
  CreateForumPostUseCase,
  DeleteForumPostUseCase,
  GetForumPostsUseCase,
  UpdateForumPostUseCase,
} from "@/domain/forum-post";
import {
  CreateForumPostDto,
  DeleteForumPostDto,
  GetForumPostsDto,
  GetForumThreadDto,
  UpdateForumPostDto,
} from "../dtos";
import {
  ForumPostApiResponseDto,
  ForumPostResponseDto,
  PaginatedForumPostsApiResponseDto,
  PaginatedForumPostsResponseDto,
} from "../res";

@ApiTags("Forum Posts")
@ApiExtraModels(
  ApiResponseDto,
  ForumPostApiResponseDto,
  ForumPostResponseDto,
  PaginatedForumPostsApiResponseDto,
  PaginatedForumPostsResponseDto
)
@Controller({ path: "forum", version: "1" })
@ApiBearerAuth("JWT-auth")
@UseGuards(BearerTokenGuard, RolesGuard)
export class ForumPostsController {
  constructor(
    private readonly adminGetForumPostsUseCase: AdminGetForumPostsUseCase,
    private readonly createForumPostUseCase: CreateForumPostUseCase,
    private readonly getForumPostsUseCase: GetForumPostsUseCase,
    private readonly updateForumPostUseCase: UpdateForumPostUseCase,
    private readonly deleteForumPostUseCase: DeleteForumPostUseCase
  ) {}

  @Message("Forum post created successfully")
  @Post("threads/:thread_id/posts")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Create forum post" })
  @ApiResponse({
    status: HttpStatus.CREATED,
    type: ForumPostApiResponseDto,
  })
  async createPost(
    @Param() params: GetForumThreadDto,
    @Body() payload: CreateForumPostDto,
    @HttpUserId() userId: string
  ) {
    return this.createForumPostUseCase.execute({
      ...payload,
      thread_id: params.thread_id,
      user_id: userId,
    });
  }

  @Message("Forum posts fetched successfully")
  @Get("threads/:thread_id/posts")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "List forum posts" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: PaginatedForumPostsApiResponseDto,
  })
  async getPosts(
    @Param() params: GetForumThreadDto,
    @Query() query: GetForumPostsDto
  ) {
    return this.getForumPostsUseCase.execute({
      ...query,
      thread_id: params.thread_id,
    });
  }

  @Message("Forum post updated successfully")
  @Patch("posts/:post_id")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Update forum post" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: ForumPostApiResponseDto,
  })
  async updatePost(
    @Param() params: DeleteForumPostDto,
    @Body() payload: UpdateForumPostDto,
    @HttpUserId() userId: string
  ) {
    return this.updateForumPostUseCase.execute({
      ...payload,
      post_id: params.post_id,
      user_id: userId,
    });
  }

  @Message("Forum post deleted successfully")
  @Delete("posts/:post_id")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Delete forum post" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: ForumPostApiResponseDto,
  })
  async deletePost(
    @Param() params: DeleteForumPostDto,
    @HttpUserId() userId: string
  ) {
    return this.deleteForumPostUseCase.execute({
      ...params,
      user_id: userId,
    });
  }
}
