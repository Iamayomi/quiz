import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class ForgotPasswordDto {
    @ApiProperty({
        description:
            "User's email address",
        example: "user@example.com",
    })
    @IsString()
    @IsNotEmpty()
    identifier: string;
}