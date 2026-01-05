

import { ApiProperty } from "@nestjs/swagger";
import {
    IsBoolean,
    IsOptional,
    IsString,
    MinLength,
    IsNotEmpty,
} from "class-validator";

export class LoginDto {
    @ApiProperty({
        description: "User's email address or phone number for login",
        example: "user@example.com or @username",
    })
    @IsString({ message: "Identifier must be a string" })
    @IsNotEmpty({ message: "Email or Username is required" })
    identifier: string;

    @ApiProperty({
        description: "User's password",
        example: "strongPass123!",
        minLength: 8,
    })
    @IsString()
    @MinLength(8, { message: "Password must be at least 8 characters long" })
    password: string;

    @ApiProperty({
        description: "Whether to require OTP verification after login",
        example: false,
        default: false,
        required: false,
    })
    @IsOptional()
    @IsBoolean()
    require_otp?: boolean;

    @ApiProperty({
        description: "Whether to admin or user",
        example: false,
        default: false,
        required: false,
    })
    @IsBoolean()
    @IsOptional()
    admin_login?: boolean;
}
