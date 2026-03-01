import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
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
  AdminGetPaymentTransactionsUseCase,
  AdminGetPaymentIssuesUseCase,
  AdminGetRevenueByChannelUseCase,
  AdminGetRevenueTrendUseCase,
} from "@/domain/payment/use-cases";
import {
  AdminGetPaymentTransactionsDto,
  AdminGetPaymentIssuesDto,
  AdminGetRevenueTrendDto,
} from "../dtos";

@ApiTags("Admin Payment")
@Controller({ path: "admin/payment", version: "1" })
@ApiBearerAuth("JWT-auth")
@UseGuards(BearerTokenGuard, RolesGuard)
@RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
export class AdminPaymentController {
  constructor(
    private readonly adminGetPaymentTransactionsUseCase: AdminGetPaymentTransactionsUseCase,
    private readonly adminGetPaymentIssuesUseCase: AdminGetPaymentIssuesUseCase,
    private readonly adminGetRevenueByChannelUseCase: AdminGetRevenueByChannelUseCase,
    private readonly adminGetRevenueTrendUseCase: AdminGetRevenueTrendUseCase
  ) {}

  @Message("Payment transactions fetched successfully")
  @Get("transactions")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "(Admin) Get payment transactions" })
  @ApiResponse({ status: HttpStatus.OK })
  async transactions(@Query() query: AdminGetPaymentTransactionsDto) {
    return this.adminGetPaymentTransactionsUseCase.execute(query);
  }

  @Message("Revenue by payment channel fetched successfully")
  @Get("revenue-by-channel")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "(Admin) Get revenue by payment channel" })
  @ApiResponse({ status: HttpStatus.OK })
  async revenueByChannel() {
    return this.adminGetRevenueByChannelUseCase.execute();
  }

  @Message("Revenue trend fetched successfully")
  @Get("revenue-trend")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "(Admin) Get revenue trend" })
  @ApiResponse({ status: HttpStatus.OK })
  async revenueTrend(@Query() query: AdminGetRevenueTrendDto) {
    return this.adminGetRevenueTrendUseCase.execute(query);
  }

  @Message("Payment issues fetched successfully")
  @Get("payment-issues")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "(Admin) Get payment issues summary",
  })
  @ApiResponse({ status: HttpStatus.OK })
  async paymentIssues(@Query() query: AdminGetPaymentIssuesDto) {
    return this.adminGetPaymentIssuesUseCase.execute(query);
  }
}
