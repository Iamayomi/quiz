import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsNotEmpty } from "class-validator";

export class RefreshTokenDto {
    @ApiProperty({
        description: "Refresh token obtained from login or previous refresh",
        example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        required: true,
    })
    @IsString()
    @IsNotEmpty({ message: "Refresh token is required" })
    refresh_token: string;
}
