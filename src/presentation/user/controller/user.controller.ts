import { HttpUserId, Message } from "@/common";
import { Express } from "express";
import {
  DeleteUserUseCase,
  GetUserAppearanceUseCase,
  GetUserLanguageUseCase,
  GetUserUseCase,
  UploadAvatarUseCase,
} from "@/domain/user/use-cases";
import { BearerTokenGuard } from "@/infrastructure/auth";
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { DeleteUserDto } from "../dto/delete-user.dto";
import {
  UpdateUserDto,
  UploadAvatarDto,
  UpdateUserLanguageDto,
  AppearanceSettingsDto,
} from "../dto";
import { UpdateUserUseCase } from "@/domain/user/use-cases/update-user.use-case";
import { UpdateUserResponse } from "@/domain/user/interfaces";

@ApiTags("User Profile")
@Controller({ path: "user/profile", version: "1" })
@UseGuards(BearerTokenGuard)
export class UserController {
  constructor(
    private readonly getUserUseCase: GetUserUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
    private readonly uploadAvatarUseCase: UploadAvatarUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly getUserLanguageUseCase: GetUserLanguageUseCase,
    private readonly getUserAppearanceUseCase: GetUserAppearanceUseCase
  ) { }

  @Message("Get user successfully")
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({
    summary: "Get current user's profile",
    description: `
Returns the authenticated user's profile information.

**Process:**
1. Validates the JWT access token from the Authorization header
2. Extracts the authenticated user context
3. Retrieves user profile data from the database
4. Returns normalized user information

**Authentication:**
- Requires a valid JWT access token
- Token must be provided in the \`Authorization: Bearer <token>\` header

**Response Structure:**
- **Success:** Returns user profile data
- **Errors:** Standard HTTP error responses

**Error Handling:**
- \`401\`: Missing or invalid authentication token
- \`403\`: Access denied or insufficient permissions
- \`404\`: User not found
- \`500\`: Internal server error

**Security Notes:**
- Endpoint is protected using JWT authentication
- User can only access their own profile
`,
  })
  @ApiResponse({ status: HttpStatus.OK })
  async getMe(@HttpUserId() userId: string): Promise<any> {
    const getUserDto = { user_id: userId };
    return this.getUserUseCase.execute(getUserDto);
  }

  @Message("Account deleted successfully")
  @Delete()
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({
    summary: "Delete User account",
    description: `
Soft deletes the authenticated user's account after password confirmation.

**Flow:**
1. Validates JWT access token
2. Confirms user password
3. Soft deletes user account
4. Revokes all active sessions

**Important:**
- Account is NOT permanently deleted
- User is logged out immediately
- OAuth accounts must re-authenticate using provider

**Security:**
- Password confirmation required
- Session invalidation enforced

**Errors:**
- \`400\`: Invalid password or unsupported account type
- \`401\`: Unauthorized
- \`404\`: User not found
- \`500\`: Internal server error
`,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Account deleted successfully",
  })
  async deleteAccount(
    @HttpUserId() userId: string,
    @Body() deleteUserDto: DeleteUserDto
  ) {
    const payload = { user_id: userId, ...deleteUserDto };
    return this.deleteUserUseCase.execute(payload);
  }

  @Message("Avatar uploaded successfully")
  @Post("avatar")
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({
    summary: "Upload user avatar",
    description: `
Uploads a profile image to Cloudinary.

**Rules:**
- Image only
- Max size: 5MB
- Auto optimized (format & quality)
- Stored securely on CDN
`,
  })
  @ApiResponse({ status: HttpStatus.OK })
  @ApiConsumes("multipart/form-data")
  @UseInterceptors(
    FileInterceptor("file", {
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
      },
      fileFilter: (_, file, cb) => {
        if (!file.mimetype.startsWith("image/")) {
          return cb(new Error("Only image files allowed"), false);
        }
        cb(null, true);
      },
    })
  )
  async uploadAvatar(
    @UploadedFile() file: Express.Multer.File,
    @Body() uploadAvatarDto: UploadAvatarDto
  ) {
    const payload = { user_id: uploadAvatarDto.user_id, file };
    return this.uploadAvatarUseCase.execute(payload);
  }

  @Message("Profile updated successfully")
  @Patch("")
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({
    summary: "Update user profile",
    description: `
Updates authenticated user's profile information.

**Updatable Fields:**
- Full name
- Email
- Username
- Phone number

**Security:**
- JWT authentication required
- Roles, email, password cannot be updated here

**Errors:**
- \`400\`: No fields provided or validation error
- \`401\`: Unauthorized
- \`404\`: User not found
- \`500\`: Internal server error
`,
  })
  @ApiResponse({ status: HttpStatus.OK })
  async updateProfile(
    @HttpUserId() userId: string,
    @Body() updateUserDto: UpdateUserDto
  ): Promise<UpdateUserResponse> {
    const payload = { user_id: userId, ...updateUserDto };
    return this.updateUserUseCase.execute(payload);
  }

  @Message("Language preference fetched successfully")
  @Get("language")
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({
    summary: "Get user's language preference and available languages",
  })
  @ApiResponse({ status: HttpStatus.OK })
  async getLanguage(@HttpUserId() userId: string): Promise<any> {
    return this.getUserLanguageUseCase.execute(userId);
  }

  @Message("Language preference updated successfully")
  @Patch("language")
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({
    summary: "Update user's preferred language",
  })
  @ApiResponse({ status: HttpStatus.OK })
  async updateLanguage(
    @HttpUserId() userId: string,
    @Body() payload: UpdateUserLanguageDto
  ): Promise<UpdateUserResponse> {
    return this.updateUserUseCase.execute({
      user_id: userId,
      language: payload.language,
    });
  }

  @Message("Appearance preference fetched successfully")
  @Get("appearance")
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({
    summary: "Get user's appearance preference and available options",
  })
  @ApiResponse({ status: HttpStatus.OK })
  async getAppearance(@HttpUserId() userId: string): Promise<any> {
    return this.getUserAppearanceUseCase.execute(userId);
  }

  @Message("Appearance preference updated successfully")
  @Patch("appearance")
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({
    summary: "Update user's appearance preferences",
  })
  @ApiResponse({ status: HttpStatus.OK })
  async updateAppearance(
    @HttpUserId() userId: string,
    @Body() payload: AppearanceSettingsDto
  ): Promise<UpdateUserResponse> {
    return this.updateUserUseCase.execute({
      user_id: userId,
      appearance: payload,
    });
  }
}
