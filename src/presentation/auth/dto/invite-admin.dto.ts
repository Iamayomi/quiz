import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
    IsEmail,
    IsEnum,
    IsOptional,
    IsString,
    MaxLength,
    MinLength,
} from "class-validator";
import { AdminPortalRole } from "@/common";


export class InviteAdminDto {
    @ApiProperty({
        description: "Email address for the admin to invite",
        example: "ops-team@emro.app",
    })
    @IsEmail()
    email: string;

    @ApiProperty({
        description: "Role to assign within the admin portal",
        enum: AdminPortalRole,
        example: AdminPortalRole.ADMIN,
    })
    @IsEnum(AdminPortalRole)
    role: AdminPortalRole;

    @ApiProperty({
        description: "Full name of the admin being invited",
        example: "Obasi",
    })
    @IsString()
    @MinLength(1)
    @MaxLength(80)
    full_name: string;

    @ApiPropertyOptional({
        description: "Optional phone number for the invited admin",
        example: "+2348012345678",
        required: false,
    })
    @IsOptional()
    @IsString()
    @MaxLength(32)
    phone_number?: string;

    @ApiPropertyOptional({
        description: "User ID",
        example: "1234567890",
    })
    @IsOptional()
    @IsString()
    invited_by?: string;

    @ApiPropertyOptional({
        description:
            "Optional note to include with the invitation (stored for audit)",
        example: "invitation send to my admin",
        maxLength: 240,
        required: false,
    })
    @IsOptional()
    @IsString()
    @MaxLength(240)
    note?: string;
}
