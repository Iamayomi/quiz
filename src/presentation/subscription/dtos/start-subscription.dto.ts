import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsObject, IsOptional, IsString, IsUUID } from "class-validator";
import { PaymentChannel } from "@/common";

export class StartSubscriptionDto {
  @ApiProperty({
    description: "User ID for the subscription",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID("4")
  user_id: string;

  @ApiProperty({
    description: "Subscription plan ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID("4")
  plan_id: string;

  @ApiPropertyOptional({
    description: "Payment provider identifier",
    example: "paystack",
  })
  @IsOptional()
  @IsString()
  provider?: string;

  @ApiPropertyOptional({
    description: "Payment provider reference",
    example: "psk_123456",
  })
  @IsOptional()
  @IsString()
  provider_ref?: string;

  @ApiPropertyOptional({
    description: "Optional payment metadata",
    example: { channel: "card", reference: "ref_123" },
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;

  @ApiPropertyOptional({
    enum: PaymentChannel,
    description: "Payment channel (e.g., card, bank transfer)",
    example: PaymentChannel.CARD,
  })
  @IsOptional()
  @IsEnum(PaymentChannel)
  channel?: PaymentChannel;
}
