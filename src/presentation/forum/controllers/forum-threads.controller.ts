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
  Req,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiExtraModels,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { Request } from "express";
import {
  ApiResponseDto,
  HttpUserId,
  Message,
  RequestUtils,
  RequireRoles,
  Role,
} from "@/common";
import { BearerTokenGuard, RolesGuard } from "@/infrastructure/auth";
import {
  CreateForumThreadUseCase,
  DeleteForumThreadUseCase,
  GetForumThreadUseCase,
  GetForumThreadsUseCase,
  ModerateForumThreadUseCase,
  UpdateForumThreadUseCase,
} from "@/domain/forum-threads";
import {
  CreateForumThreadDto,
  DeleteForumThreadDto,
  GetForumThreadDto,
  GetForumThreadsDto,
  ModerateForumThreadDto,
  UpdateForumThreadDto,
} from "../dtos";
import {
  ForumThreadApiResponseDto,
  ForumThreadResponseDto,
  PaginatedForumThreadsApiResponseDto,
  PaginatedForumThreadsResponseDto,
} from "../res";

@ApiTags("Forum Threads")
@ApiExtraModels(
  ApiResponseDto,
  ForumThreadApiResponseDto,
  ForumThreadResponseDto,
  PaginatedForumThreadsApiResponseDto,
  PaginatedForumThreadsResponseDto
)
@Controller({ path: "forum/threads", version: "1" })
@ApiBearerAuth("JWT-auth")
@UseGuards(BearerTokenGuard, RolesGuard)
export class ForumThreadsController {
  constructor(
    private readonly createForumThreadUseCase: CreateForumThreadUseCase,
    private readonly getForumThreadsUseCase: GetForumThreadsUseCase,
    private readonly getForumThreadUseCase: GetForumThreadUseCase,
    private readonly updateForumThreadUseCase: UpdateForumThreadUseCase,
    private readonly moderateForumThreadUseCase: ModerateForumThreadUseCase,
    private readonly deleteForumThreadUseCase: DeleteForumThreadUseCase
  ) {}

  @Message("Forum thread created successfully")
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Create forum thread" })
  @ApiResponse({
    status: HttpStatus.CREATED,
    type: ForumThreadApiResponseDto,
  })
  async createThread(
    @Body() payload: CreateForumThreadDto,
    @HttpUserId() userId: string
  ) {
    return this.createForumThreadUseCase.execute({
      ...payload,
      user_id: userId,
    });
  }

  @Message("Forum threads fetched successfully")
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "List forum threads" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: PaginatedForumThreadsApiResponseDto,
  })
  async getThreads(@Query() query: GetForumThreadsDto) {
    return this.getForumThreadsUseCase.execute(query);
  }

  @Message("Forum thread fetched successfully")
  @Get(":thread_id")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get forum thread" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: ForumThreadApiResponseDto,
  })
  async getThread(
    @Param() params: GetForumThreadDto,
    @Req() req: Request,
    @HttpUserId() userId?: string
  ) {
    return this.getForumThreadUseCase.execute(
      RequestUtils.enrichRequest({ ...params, viewer_id: userId }, req.headers)
    );
  }

  @Message("Forum thread updated successfully")
  @Patch(":thread_id")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Update forum thread" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: ForumThreadApiResponseDto,
  })
  async updateThread(
    @Param() params: GetForumThreadDto,
    @Body() payload: UpdateForumThreadDto,
    @HttpUserId() userId: string
  ) {
    return this.updateForumThreadUseCase.execute({
      ...payload,
      thread_id: params.thread_id,
      user_id: userId,
    });
  }

  @Message("Forum thread moderated successfully")
  @Patch(":thread_id/moderate")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) Moderate forum thread" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: ForumThreadApiResponseDto,
  })
  async moderateThread(
    @Param() params: GetForumThreadDto,
    @Body() payload: ModerateForumThreadDto
  ) {
    return this.moderateForumThreadUseCase.execute({
      ...payload,
      thread_id: params.thread_id,
    });
  }

  @Message("Forum thread deleted successfully")
  @Delete(":thread_id")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Delete forum thread" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: ForumThreadApiResponseDto,
  })
  async deleteThread(
    @Param() params: DeleteForumThreadDto,
    @HttpUserId() userId: string
  ) {
    return this.deleteForumThreadUseCase.execute({
      ...params,
      user_id: userId,
    });
  }
}
