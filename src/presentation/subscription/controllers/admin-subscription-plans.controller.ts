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
  AdminCreateSubscriptionPlanUseCase,
  AdminDeleteSubscriptionPlanUseCase,
  AdminGetActiveSubscriptionPlansUseCase,
  AdminUpdateSubscriptionPlanUseCase,
} from "@/domain/subscription/use-cases";
import { AdminGetPaymentStatsUseCase } from "@/domain/payment/use-cases";
import {
  AdminCreateSubscriptionPlanDto,
  AdminDeleteSubscriptionPlanDto,
  AdminUpdateSubscriptionPlanDto,
  GetSubscriptionPlanDto,
} from "../dtos";

@ApiTags("Admin Subscription Plans")
@Controller({ path: "admin/subscription-plans", version: "1" })
@ApiBearerAuth("JWT-auth")
@UseGuards(BearerTokenGuard, RolesGuard)
@RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
export class AdminSubscriptionPlansController {
  constructor(
    private readonly adminCreateSubscriptionPlanUseCase: AdminCreateSubscriptionPlanUseCase,
    private readonly adminUpdateSubscriptionPlanUseCase: AdminUpdateSubscriptionPlanUseCase,
    private readonly adminDeleteSubscriptionPlanUseCase: AdminDeleteSubscriptionPlanUseCase,
    private readonly adminGetActiveSubscriptionPlansUseCase: AdminGetActiveSubscriptionPlansUseCase,
    private readonly adminGetPaymentDashboardUseCase: AdminGetPaymentStatsUseCase
  ) {}

  @Message("Active subscription plans fetched successfully")
  @Get("active")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "(Admin) List active subscription plans with metrics",
  })
  @ApiResponse({ status: HttpStatus.OK })
  async listActivePlans() {
    return this.adminGetActiveSubscriptionPlansUseCase.execute();
  }

  @Message("Subscription plan created successfully")
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "(Admin) Create a subscription plan" })
  @ApiResponse({ status: HttpStatus.CREATED })
  async create(@Body() payload: AdminCreateSubscriptionPlanDto) {
    return this.adminCreateSubscriptionPlanUseCase.execute(payload);
  }

  @Message("Subscription plan updated successfully")
  @Patch(":plan_id")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "(Admin) Update a subscription plan" })
  @ApiResponse({ status: HttpStatus.OK })
  async update(
    @Param() params: GetSubscriptionPlanDto,
    @Body() payload: AdminUpdateSubscriptionPlanDto
  ) {
    return this.adminUpdateSubscriptionPlanUseCase.execute({
      ...payload,
      plan_id: params.plan_id,
    });
  }

  @Message("Subscription plan deleted successfully")
  @Delete(":plan_id")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "(Admin) Delete a subscription plan" })
  @ApiResponse({ status: HttpStatus.OK })
  async delete(@Param() payload: AdminDeleteSubscriptionPlanDto) {
    return this.adminDeleteSubscriptionPlanUseCase.execute(payload);
  }

  @Message("Payment dashboard stats fetched successfully")
  @Get("dashboard/payments")
  @HttpCode(HttpStatus.OK)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({
    summary: "(Admin) Get payment dashboard stats",
    description: `
  Fetches payment-related summary counts:

  - Active subscription plans
  - Renewals due (next 7 days)
  - Failed payments
  - Revenue rate (monthly recurring revenue from active subscriptions)
  `,
  })
  @ApiResponse({ status: HttpStatus.OK })
  async getPaymentDashboardStats(): Promise<any> {
    return this.adminGetPaymentDashboardUseCase.execute();
  }
}
