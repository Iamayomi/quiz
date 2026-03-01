import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from "class-validator";
import { PaymentProvider, PaymentStatus, SubscriptionPlan } from "@/common";

export class AdminGetPaymentTransactionsDto {
  @ApiPropertyOptional({
    description: "Page number",
    example: 1,
    default: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    description: "Number of records per page (max 100)",
    example: 20,
    default: 20,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @ApiPropertyOptional({
    description: "Filter by user ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsOptional()
  @IsUUID("4")
  user_id?: string;

  @ApiPropertyOptional({
    description: "Filter by subscription ID",
    example: "123e4567-e89b-12d3-a456-426614174111",
  })
  @IsOptional()
  @IsUUID("4")
  subscription_id?: string;

  @ApiPropertyOptional({
    description: "Filter by status",
    enum: PaymentStatus,
  })
  @IsOptional()
  @IsEnum(PaymentStatus)
  status?: PaymentStatus;

  @ApiPropertyOptional({
    description: "Filter by payment provider",
    enum: PaymentProvider,
  })
  @IsOptional()
  @IsEnum(PaymentProvider)
  provider?: PaymentProvider;

  @ApiPropertyOptional({
    description: "Filter by subscription plan",
    enum: SubscriptionPlan,
  })
  @IsOptional()
  @IsEnum(SubscriptionPlan)
  plan?: SubscriptionPlan;

  @ApiPropertyOptional({
    description: "Filter by merchant reference",
    example: "17649602",
  })
  @IsOptional()
  @IsString()
  merchant_reference?: string;

  @ApiPropertyOptional({
    description: "Filter by provider reference",
    example: "PTSA1220246261518348000",
  })
  @IsOptional()
  @IsString()
  provider_reference?: string;

  @ApiPropertyOptional({
    description: "From date (ISO 8601)",
    example: "2025-01-01",
  })
  @IsOptional()
  @IsString()
  from?: string;

  @ApiPropertyOptional({
    description: "To date (ISO 8601)",
    example: "2025-12-31",
  })
  @IsOptional()
  @IsString()
  to?: string;
}
