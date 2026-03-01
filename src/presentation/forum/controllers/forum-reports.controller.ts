import {
  Body,
  Controller,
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
import {
  ApiResponseDto,
  HttpUserId,
  Message,
  RequireRoles,
  Role,
} from "@/common";
import { BearerTokenGuard, RolesGuard } from "@/infrastructure/auth";
import {
  CreateForumReportUseCase,
  GetForumReportsUseCase,
  ResolveForumReportUseCase,
} from "@/domain/forum-reports";
import {
  CreateForumReportDto,
  DeleteForumPostDto,
  GetForumReportsDto,
  ResolveForumReportDto,
} from "../dtos";
import {
  ForumReportApiResponseDto,
  ForumReportResponseDto,
  PaginatedForumReportsApiResponseDto,
  PaginatedForumReportsResponseDto,
} from "../res";

@ApiTags("Forum Reports")
@ApiExtraModels(
  ApiResponseDto,
  ForumReportApiResponseDto,
  ForumReportResponseDto,
  PaginatedForumReportsApiResponseDto,
  PaginatedForumReportsResponseDto
)
@Controller({ path: "forum", version: "1" })
@ApiBearerAuth("JWT-auth")
@UseGuards(BearerTokenGuard, RolesGuard)
export class ForumReportsController {
  constructor(
    private readonly createForumReportUseCase: CreateForumReportUseCase,
    private readonly getForumReportsUseCase: GetForumReportsUseCase,
    private readonly resolveForumReportUseCase: ResolveForumReportUseCase
  ) {}

  @Message("Report submitted")
  @Post("posts/:post_id/reports")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Report a post" })
  @ApiResponse({
    status: HttpStatus.CREATED,
    type: ForumReportApiResponseDto,
  })
  async reportPost(
    @Param() params: DeleteForumPostDto,
    @Body() payload: CreateForumReportDto,
    @HttpUserId() userId: string
  ) {
    return this.createForumReportUseCase.execute({
      ...payload,
      post_id: params.post_id,
      user_id: userId,
    });
  }

  @Message("Reports fetched")
  @Get("reports")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) List reports" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: PaginatedForumReportsApiResponseDto,
  })
  async getReports(@Query() query: GetForumReportsDto) {
    return this.getForumReportsUseCase.execute(query);
  }

  @Message("Report resolved")
  @Patch("reports/:report_id/resolve")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) Resolve report" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: ForumReportApiResponseDto,
  })
  async resolveReport(
    @Param() params: ResolveForumReportDto,
    @HttpUserId() userId: string
  ) {
    return this.resolveForumReportUseCase.execute({
      ...params,
      user_id: userId,
    });
  }
}
