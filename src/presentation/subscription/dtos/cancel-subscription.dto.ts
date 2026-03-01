import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, IsUUID, MaxLength } from "class-validator";

export class CancelSubscriptionDto {
@ApiProperty({
    description: "User ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID("4")
  user_id: string;

  @ApiPropertyOptional({
    description: "Reason for cancellation",
    example: "Switching to yearly plan",
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  reason?: string;
}
