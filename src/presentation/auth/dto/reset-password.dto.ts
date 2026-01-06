import { ApiProperty } from "@nestjs/swagger";
import { IsString, MinLength } from "class-validator";

export class ResetPasswordDto {
    @ApiProperty({
        description: "Reset reference returned from OTP verification",
        example: "reset_ref_1234567890abcdef",
    })
    @IsString()
    reset_reference: string;

    @ApiProperty({
        description: "New password (minimum 8 characters)",
        example: "NewSecurePass123!",
        minLength: 8,
    })
    @IsString()
    @MinLength(8)
    new_password: string;
}
