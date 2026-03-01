import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { BearerTokenGuard } from "@/infrastructure/auth";
import { HttpUserId, Message } from "@/common";
import {
  CancelSubscriptionUseCase,
  GetCurrentSubscriptionUseCase,
  GetSubscriptionPlansUseCase,
  GetSubscriptionPlanUseCase,
  StartSubscriptionUseCase,
} from "@/domain/subscription/use-cases";
import { InitializeSubscriptionPaymentUseCase } from "@/domain/payment/use-cases";
import {
  CancelSubscriptionDto,
  GetSubscriptionPlanDto,
  InitializeSubscriptionPaymentDto,
  StartSubscriptionDto,
} from "../dtos";

@ApiTags("Subscription")
@Controller({ path: "subscription", version: "1" })
@ApiBearerAuth("JWT-auth")
@UseGuards(BearerTokenGuard)
export class SubscriptionController {
  constructor(
    private readonly getSubscriptionPlansUseCase: GetSubscriptionPlansUseCase,
    private readonly getSubscriptionPlanUseCase: GetSubscriptionPlanUseCase,
    private readonly getCurrentSubscriptionUseCase: GetCurrentSubscriptionUseCase,
    private readonly startSubscriptionUseCase: StartSubscriptionUseCase,
    private readonly initializeSubscriptionPaymentUseCase: InitializeSubscriptionPaymentUseCase,
    private readonly cancelSubscriptionUseCase: CancelSubscriptionUseCase
  ) {}

  @Message("Subscription plans fetched successfully")
  @Get("plans")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get subscription plans and benefits" })
  @ApiResponse({ status: HttpStatus.OK })
  async plans() {
    return this.getSubscriptionPlansUseCase.execute();
  }

  @Message("Subscription plan fetched successfully")
  @Get("plans/:plan_id")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get a subscription plan" })
  @ApiResponse({ status: HttpStatus.OK })
  async plan(@Param() payload: GetSubscriptionPlanDto) {
    return this.getSubscriptionPlanUseCase.execute({
      plan_id: payload.plan_id,
      include_inactive: false,
    });
  }

  @Message("Subscription fetched successfully")
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get current user's subscription" })
  @ApiResponse({ status: HttpStatus.OK })
  async current(@HttpUserId() userId: string) {
    return this.getCurrentSubscriptionUseCase.execute(userId);
  }

  @Message("Subscription started successfully")
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Start a subscription" })
  @ApiResponse({ status: HttpStatus.CREATED })
  async start(
    @HttpUserId() userId: string,
    @Body() payload: StartSubscriptionDto
  ) {
    return this.startSubscriptionUseCase.execute({
      ...payload,
      user_id: userId,
    });
  }

  @Message("Subscription payment initialized successfully")
  @Post("initialize")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Initialize subscription payment" })
  @ApiResponse({ status: HttpStatus.CREATED })
  async initialize(
    @HttpUserId() userId: string,
    @Body() payload: InitializeSubscriptionPaymentDto
  ) {
    return this.initializeSubscriptionPaymentUseCase.execute({
      ...payload,
      user_id: userId,
    });
  }

  @Message("Subscription canceled successfully")
  @Post("cancel")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Cancel current subscription" })
  @ApiResponse({ status: HttpStatus.OK })
  async cancel(
    @HttpUserId() userId: string,
    @Body() payload: CancelSubscriptionDto
  ) {
    return this.cancelSubscriptionUseCase.execute({
      ...payload,
      user_id: userId,
    });
  }
}
