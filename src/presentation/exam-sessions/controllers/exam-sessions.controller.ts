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
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import {
  HttpUserId,
  Message,
  RequireRoles,
  RequireSubscription,
  Role,
} from "@/common";
import { BearerTokenGuard, SubscriptionGuard } from "@/infrastructure/auth";
import {
  CreateExamSessionUseCase,
  DeleteExamSessionUseCase,
  FinishExamSessionUseCase,
  GetExamSessionSummaryUseCase,
  GetExamSessionUseCase,
  GetExamSessionsUseCase,
  UpdateExamSessionUseCase,
} from "@/domain/exam-sessions/use-cases";
import {
  UpdateExamSessionDto,
  CreateExamSessionDto,
  DeleteExamSessionDto,
  FinishExamSessionDto,
  GetExamSessionDto,
  GetExamSessionsDto,
} from "../dtos";

@ApiTags("Exam Sessions")
@Controller({ path: "exam-sessions", version: "1" })
@ApiBearerAuth("JWT-auth")
@UseGuards(BearerTokenGuard, SubscriptionGuard)
@RequireSubscription()
export class ExamSessionsController {
  constructor(
    private readonly createExamSessionUseCase: CreateExamSessionUseCase,
    private readonly getExamSessionsUseCase: GetExamSessionsUseCase,
    private readonly getExamSessionUseCase: GetExamSessionUseCase,
    private readonly updateExamSessionUseCase: UpdateExamSessionUseCase,
    private readonly deleteExamSessionUseCase: DeleteExamSessionUseCase,
    private readonly finishExamSessionUseCase: FinishExamSessionUseCase,
    private readonly getExamSessionSummaryUseCase: GetExamSessionSummaryUseCase
  ) {}

  @Message("Exam session created successfully")
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Start a new exam session" })
  @ApiResponse({ status: HttpStatus.CREATED })
  async create(
    @Body() payload: CreateExamSessionDto,
    @HttpUserId() userId: string
  ) {
    return this.createExamSessionUseCase.execute({
      ...payload,
      user_id: userId,
    });
  }

  @Message("Exam sessions fetched successfully")
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get current user's exam sessions" })
  @ApiResponse({ status: HttpStatus.OK })
  async getSessions(@Query() query: GetExamSessionsDto) {
    return this.getExamSessionsUseCase.execute({ ...query });
  }

  @Message("Exam session fetched successfully")
  @Get(":session_id")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get a single exam session" })
  @ApiResponse({ status: HttpStatus.OK })
  async getSession(@Param() payload: GetExamSessionDto) {
    return this.getExamSessionUseCase.execute({
      ...payload,
    });
  }

  @Message("Exam session finished successfully")
  @Post(":session_id/finish")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Finish an exam session" })
  @ApiResponse({ status: HttpStatus.OK })
  async finish(
    @Param() params: GetExamSessionDto,
    @Body() payload: FinishExamSessionDto,
    @HttpUserId() userId: string
  ) {
    return this.finishExamSessionUseCase.execute({
      ...payload,
      session_id: params.session_id,
      user_id: userId,
    });
  }

  @Message("Exam session summary fetched successfully")
  @Get(":session_id/summary")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get exam session summary" })
  @ApiResponse({ status: HttpStatus.OK })
  async summary(@Param() payload: GetExamSessionDto) {
    return this.getExamSessionSummaryUseCase.execute({
      ...payload,
    });
  }

  @Message("Exam session updated successfully")
  @Patch(":session_id")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) Update exam session" })
  @ApiResponse({ status: HttpStatus.OK })
  async update(@Body() payload: UpdateExamSessionDto) {
    return this.updateExamSessionUseCase.execute({
      ...payload,
    });
  }

  @Message("Exam session deleted successfully")
  @Delete(":session_id")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) Delete exam session" })
  @ApiResponse({ status: HttpStatus.OK })
  async delete(@Param() payload: DeleteExamSessionDto) {
    return this.deleteExamSessionUseCase.execute(payload);
  }
}
