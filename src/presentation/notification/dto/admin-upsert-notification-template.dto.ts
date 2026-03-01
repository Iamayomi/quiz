import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsEnum,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
} from "class-validator";
import { NotificationChannel } from "@/common";

export class AdminUpsertNotificationTemplateDto {
  @ApiProperty({
    description: "Notification event key",
    example: "auth.password_reset",
  })
  @IsString()
  @IsNotEmpty()
  event_key!: string;

  @ApiProperty({
    description: "Delivery channel",
    enum: NotificationChannel,
    example: NotificationChannel.EMAIL,
  })
  @IsEnum(NotificationChannel)
  channel!: NotificationChannel;

  @ApiPropertyOptional({
    description: "Title for in-app/push",
    example: "Reset your password",
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({
    description: "Subject for email",
    example: "Reset your password",
  })
  @IsOptional()
  @IsString()
  subject?: string;

  @ApiPropertyOptional({
    description: "Notification body (supports {variables})",
    example: "Use this code to reset your password: {otp_code}",
  })
  @IsOptional()
  @IsString()
  body?: string;

  @ApiPropertyOptional({
    description: "CTA text",
    example: "Reset now",
  })
  @IsOptional()
  @IsString()
  cta_text?: string;

  @ApiPropertyOptional({
    description: "CTA URL",
    example: "https://app.example.com/reset",
  })
  @IsOptional()
  @IsString()
  cta_url?: string;

  @ApiPropertyOptional({
    description: "Variables used in the template",
    example: { otp_code: "123456" },
    type: Object,
  })
  @IsOptional()
  @IsObject()
  variables?: Record<string, string>;
}
