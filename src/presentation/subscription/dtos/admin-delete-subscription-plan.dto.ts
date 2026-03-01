import { ApiProperty } from "@nestjs/swagger";
import { IsUUID } from "class-validator";

export class AdminDeleteSubscriptionPlanDto {
  @ApiProperty({
    description: "Plan ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID("4")
  plan_id: string;
}
