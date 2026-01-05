import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsOptional, IsString } from "class-validator";

export class LogoutDto {
    @ApiProperty({
        description:
            "Session ID to logout (optional - if not provided, logs out current session)",
        example: "session_abc123def456",
        required: false,
    })
    @IsString()
    @IsOptional()
    session_id?: string;

    @ApiProperty({
        description: "Whether to revoke all sessions for the user",
        example: false,
        required: false,
        default: false,
    })
    @IsBoolean()
    @IsOptional()
    revoke_all_sessions?: boolean;
}
