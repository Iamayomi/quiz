import { Message, RequireRoles, RequireSubscription, Role } from "@/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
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
  BearerTokenGuard,
  RolesGuard,
  SubscriptionGuard,
} from "@/infrastructure/auth";
import { ApiOperation, ApiResponse } from "@nestjs/swagger";
import {
  CreateExamsUseCase,
  GetExamUseCase,
  AdminGetExamsUseCase,
  ArchiveExamUseCase,
  DeleteExamUseCase,
  UpdateExamsUseCase,
  AdminGetExamDashboardUseCase,
} from "@/domain/exams/use-cases";
import {
  CreateExamDto,
  DeleteExamDto,
  GetExamDto,
  AdminGetExamsDto,
  UpdateExamDto,
} from "../dtos";

@ApiTags("Examination")
@Controller({ path: "exams", version: "1" })
@ApiBearerAuth("JWT-auth")
export class ExamsController {
  constructor(
    private readonly createExamsUseCase: CreateExamsUseCase,
    private readonly archiveExamUseCase: ArchiveExamUseCase,
    private readonly deleteExamUseCase: DeleteExamUseCase,
    private readonly updateExamsUseCase: UpdateExamsUseCase,
    private readonly adminGetExamsUseCase: AdminGetExamsUseCase,
    private readonly getExamUseCase: GetExamUseCase,
    private readonly adminGetExamDashboardUseCase: AdminGetExamDashboardUseCase
  ) {}

  @Message("Examination created successfully")
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @ApiOperation({
    summary: "(Admin) Create a new Examination",
    description: "Allows an admin to create a new Examination in the system.",
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: "Examination created successfully",
  })
  async createExams(@Body() payload: CreateExamDto): Promise<any> {
    return await this.createExamsUseCase.execute(payload);
  }

  @Message("Examination archived successfully")
  @Delete(":exam_id")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @ApiOperation({
    summary: "(Admin) Archive an Examination",
    description: "Allows an admin to archive an Examination from the system.",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Examination archived successfully",
  })
  async archiveExam(@Param() payload: DeleteExamDto): Promise<any> {
    return await this.archiveExamUseCase.execute(payload);
  }

  @Message("Examination permanently deleted successfully")
  @Delete(":exam_id/permanent")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.SYSTEM_ADMIN)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @ApiOperation({
    summary: "(Super Admin) Permanently Delete an Examination",
    description:
      "Allows an admin to permanently delete an Examination from the system.",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Examination permanently deleted successfully",
  })
  async hardDeleteExam(@Param() payload: DeleteExamDto): Promise<any> {
    return await this.deleteExamUseCase.execute(payload);
  }

  @Message("Examination updated successfully")
  @Patch(":exam_id")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @ApiOperation({
    summary: "(Admin) Update an Examination",
    description: "Allows an admin to update an Examination in the system.",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Examination updated successfully",
  })
  async updateExams(@Body() payload: UpdateExamDto): Promise<any> {
    return await this.updateExamsUseCase.execute(payload);
  }

  @Message("Examination fetched successfully")
  @Get(":exam_id")
  @HttpCode(HttpStatus.OK)
  // @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @RequireSubscription()
  @UseGuards(BearerTokenGuard, RolesGuard, SubscriptionGuard)
  @ApiOperation({
    summary: "Get an Examination (Premium)",
    description: "Retrieves an Examination for subscribed users.",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Examination fetched successfully",
  })
  async getExam(@Param() payload: GetExamDto): Promise<any> {
    return await this.getExamUseCase.execute(payload);
  }

  @Message("Examination fetched successfully")
  @Get()
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @ApiOperation({
    summary: "(Admin) Get Examinations",
    description: "Allows an admin to get Examinations from the system.",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Examinations fetched successfully",
  })
  async getExams(@Query() payload: AdminGetExamsDto): Promise<any> {
    return await this.adminGetExamsUseCase.execute(payload);
  }

  @Message("Exam dashboard stats fetched successfully")
  @Get("dashboard/exams")
  @HttpCode(HttpStatus.OK)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({
    summary: "(Admin) Get exam dashboard stats",
    description: `
  Fetches exam-related summary counts:

  - Total exams created
  - Active exams (scheduled or ongoing)
  - Student taken exams (completed exam sessions)
  - Avg completion rate (% of completed exam sessions)
  `,
  })
  @ApiResponse({ status: HttpStatus.OK })
  async getExamDashboardStats(): Promise<any> {
    return this.adminGetExamDashboardUseCase.execute();
  }
}
