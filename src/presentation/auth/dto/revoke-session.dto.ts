import { ApiProperty } from "@nestjs/swagger";
import { IsString } from "class-validator";

export class RevokeSessionDto {
    @ApiProperty({ description: "Session ID to revoke" })
    @IsString()
    session_id: string;

    @ApiProperty({ description: "User ID who owns the session" })
    @IsString()
    user_id: string;
}
