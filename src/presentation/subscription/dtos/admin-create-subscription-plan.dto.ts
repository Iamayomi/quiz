import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from "class-validator";
import { SubscriptionPlan } from "@/common";

export class AdminCreateSubscriptionPlanDto {
  @ApiProperty({
    description: "Plan identifier",
    enum: SubscriptionPlan,
    example: SubscriptionPlan.MONTHLY,
  })
  @IsEnum(SubscriptionPlan)
  plan: SubscriptionPlan;

  @ApiProperty({
    description: "Display name",
    example: "Monthly",
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: "Price",
    example: 2500,
  })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  price: number;

  @ApiPropertyOptional({
    description: "Currency",
    example: "NGN",
  })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiProperty({
    description: "Billing cycle in months",
    example: 1,
  })
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  billing_cycle_months: number;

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
