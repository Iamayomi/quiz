import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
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
import { Message, RequireRoles, Role } from "@/common";
import { BearerTokenGuard, RolesGuard } from "@/infrastructure/auth";
import {
  AdminDeleteNotificationTemplateUseCase,
  AdminGetNotificationAnalyticsUseCase,
  AdminGetNotificationTemplatesUseCase,
  AdminGetNotificationUseCase,
  AdminGetNotificationsUseCase,
  AdminRetryNotificationUseCase,
  AdminUpsertNotificationTemplateUseCase,
} from "@/domain/notification/use-cases";
import {
  AdminNotificationAnalyticsDto,
  AdminGetNotificationTemplatesDto,
  AdminGetNotificationsDto,
  AdminNotificationIdDto,
  AdminNotificationTemplateIdDto,
  AdminUpsertNotificationTemplateDto,
} from "../dto";

@ApiTags("Admin Notification")
@Controller({ path: "admin/notifications", version: "1" })
@ApiBearerAuth("JWT-auth")
@UseGuards(BearerTokenGuard, RolesGuard)
@RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
export class AdminNotificationController {
  constructor(
    private readonly adminGetNotificationTemplatesUseCase: AdminGetNotificationTemplatesUseCase,
    private readonly adminUpsertNotificationTemplateUseCase: AdminUpsertNotificationTemplateUseCase,
    private readonly adminDeleteNotificationTemplateUseCase: AdminDeleteNotificationTemplateUseCase,
    private readonly adminGetNotificationsUseCase: AdminGetNotificationsUseCase,
    private readonly adminGetNotificationUseCase: AdminGetNotificationUseCase,
    private readonly adminRetryNotificationUseCase: AdminRetryNotificationUseCase,
    private readonly adminGetNotificationAnalyticsUseCase: AdminGetNotificationAnalyticsUseCase
  ) {}

  @Message("Notification templates fetched successfully")
  @Get("templates")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "(Admin) List notification templates" })
  @ApiResponse({ status: HttpStatus.OK })
  async listTemplates(@Query() query: AdminGetNotificationTemplatesDto) {
    return this.adminGetNotificationTemplatesUseCase.execute(query);
  }

  @Message("Notification template saved successfully")
  @Post("templates")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "(Admin) Create or update notification template" })
  @ApiResponse({ status: HttpStatus.OK })
  async upsertTemplate(@Body() body: AdminUpsertNotificationTemplateDto) {
    return this.adminUpsertNotificationTemplateUseCase.execute(body);
  }

  @Message("Notification template deleted successfully")
  @Delete("templates/:template_id")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "(Admin) Delete notification template" })
  @ApiResponse({ status: HttpStatus.OK })
  async deleteTemplate(@Param() params: AdminNotificationTemplateIdDto) {
    return this.adminDeleteNotificationTemplateUseCase.execute(params);
  }

  @Message("Notification analytics fetched successfully")
  @Get("analytics")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "(Admin) Notification analytics" })
  @ApiResponse({ status: HttpStatus.OK })
  async analytics(@Query() query: AdminNotificationAnalyticsDto) {
    return this.adminGetNotificationAnalyticsUseCase.execute(query);
  }

  @Message("Notifications fetched successfully")
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "(Admin) List notifications" })
  @ApiResponse({ status: HttpStatus.OK })
  async listNotifications(@Query() query: AdminGetNotificationsDto) {
    return this.adminGetNotificationsUseCase.execute(query);
  }

  @Message("Notification fetched successfully")
  @Get("notification/:notification_id")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "(Admin) Get notification" })
  @ApiResponse({ status: HttpStatus.OK })
  async getNotification(@Param() params: AdminNotificationIdDto) {
    return this.adminGetNotificationUseCase.execute(params);
  }

  @Message("Notification queued for retry")
  @Post("notification/:notification_id/retry")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "(Admin) Retry notification delivery" })
  @ApiResponse({ status: HttpStatus.OK })
  async retryNotification(@Param() params: AdminNotificationIdDto) {
    return this.adminRetryNotificationUseCase.execute(params);
  }
}
