import { ApiProperty } from "@nestjs/swagger";
import { IsString, Length } from "class-validator";

export class VerifyOtpDto {
    @ApiProperty({
        description: "OTP reference received from registration",
        example: "otp_ref_1234567890abcdef",
        format: "string",
    })
    @IsString()
    otp_reference: string;

    @ApiProperty({
        description: "6-digit OTP code received via email",
        example: "123456",
        minLength: 6,
        maxLength: 6,
        pattern: "^[0-9]{6}$",
    })
    @IsString()
    @Length(6, 6, { message: "OTP code must be exactly 6 digits" })
    otp_code: string;
}
