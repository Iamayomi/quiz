import { IsString, IsOptional, IsBoolean } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class OAuthSigninDto {
  @ApiProperty({
    description:
      "Firebase ID token obtained from the client after OAuth sign-in",
    example: "eyJhbGciOiJSUzI1NiIsImtpZCI6Ij...",
  })
  @IsString()
  id_token: string;

  @ApiPropertyOptional({
    description: "Optional flag to indicate admin portal login",
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  admin_login?: boolean;
}
