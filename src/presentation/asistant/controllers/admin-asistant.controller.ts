import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiExtraModels,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { BearerTokenGuard, RolesGuard } from "@/infrastructure/auth";
import {
  ApiResponseDto,
  Message,
  RequireRoles,
  Role,
  StructuredLogger,
} from "@/common";
import { AdminGetAsistantDashboardUseCase } from "@/domain/asistant/use-cases";
import {
  AdminAsistantDashboardApiResponseDto,
  AdminAsistantDashboardResponseDto,
} from "../res";
import { AdminAsistantDashboardResponse } from "@/domain/asistant";

@ApiTags("Admin Asistant")
@ApiExtraModels(
  ApiResponseDto,
  AdminAsistantDashboardApiResponseDto,
  AdminAsistantDashboardResponseDto
)
@Controller({ path: "admin/asistant", version: "1" })
@ApiBearerAuth("JWT-auth")
@UseGuards(BearerTokenGuard, RolesGuard)
@RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
export class AdminAsistantController {
  private readonly logger = new StructuredLogger(AdminAsistantController.name);

  constructor(
    private readonly adminGetAsistantDashboardUseCase: AdminGetAsistantDashboardUseCase
  ) {}

  @Message("Asistant dashboard fetched successfully")
  @Get("dashboard")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "(Admin) Get Asistant dashboard" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: AdminAsistantDashboardApiResponseDto,
  })
  async dashboard(): Promise<AdminAsistantDashboardResponse> {
    this.logger.info("Admin Asistant dashboard requested");
    return await this.adminGetAsistantDashboardUseCase.execute();
  }
}
