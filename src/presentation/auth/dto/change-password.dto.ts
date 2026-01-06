import { ApiProperty } from "@nestjs/swagger";
import { IsString, MinLength } from "class-validator";

export class ChangePasswordDto {
    @ApiProperty({
        description: "User ID",
        example: "1234567890",
    })
    @IsString()
    user_id: string;

    @ApiProperty({
        description: "Current password for verification",
        example: "CurrentPass123!",
        minLength: 8,
    })
    @IsString()
    @MinLength(8)
    current_password: string;

    @ApiProperty({
        description: "New password (minimum 8 characters)",
        example: "NewSecurePass123!",
        minLength: 8,
    })
    @IsString()
    @MinLength(8)
    new_password: string;
}
