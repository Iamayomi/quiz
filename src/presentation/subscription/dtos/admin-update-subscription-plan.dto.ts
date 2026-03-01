import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from "class-validator";

export class AdminUpdateSubscriptionPlanDto {
  @ApiProperty({
    description: "Subscription plan ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID("4")
  plan_id: string;

  @ApiPropertyOptional({
    description: "Display name",
    example: "Monthly",
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    description: "Price",
    example: 2500,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  price?: number;

  @ApiPropertyOptional({
    description: "Currency",
    example: "NGN",
  })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional({
    description: "Billing cycle in months",
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  billing_cycle_months?: number;

  @ApiPropertyOptional({
    description: "Is popular plan",
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  is_popular?: boolean;

  @ApiPropertyOptional({
    description: "Savings percent",
    example: 20,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100)
  savings_percent?: number;

  @ApiPropertyOptional({
    description: "Perks list",
    example: ["All pro features included", "Cancel anytime"],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  perks?: string[];

  @ApiPropertyOptional({
    description: "Is active",
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
