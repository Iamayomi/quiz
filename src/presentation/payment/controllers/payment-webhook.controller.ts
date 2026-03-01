import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
} from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { HandlePaymentWebhookUseCase } from "@/domain/payment/use-cases";
import { BodyRequest, Message } from "@/common";

@ApiTags("Payment Webhook")
@Controller({ path: "webhooks/payaza", version: "1" })
export class PaymentWebhookController {
  constructor(
    private readonly handlePaymentWebhookUseCase: HandlePaymentWebhookUseCase
  ) {}

  @Message("Webhook received")
  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Handle Payment webhook notifications" })
  @ApiResponse({ status: HttpStatus.OK })
  async handle(@Req() req: BodyRequest, @Body() payload: Record<string, any>) {
    const rawBody = req.rawBody ?? JSON.stringify(payload);
    return this.handlePaymentWebhookUseCase.execute({
      rawBody,
      headers: req.headers,
      payload,
    });
  }
}
