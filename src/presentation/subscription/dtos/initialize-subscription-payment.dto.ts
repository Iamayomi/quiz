import { ApiProperty } from "@nestjs/swagger";
import { IsUUID } from "class-validator";

export class InitializeSubscriptionPaymentDto {
  @ApiProperty({
    description: "Subscription plan ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID("4")
  plan_id: string;

  @ApiProperty({
    description: "User ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID("4")
  user_id: string;
}
