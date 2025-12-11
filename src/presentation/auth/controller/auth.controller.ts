import { Body, Controller, HttpCode, HttpStatus, Post, Req } from "@nestjs/common";
import { Request } from "express";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { RegisterDto } from "../dto/register.dto";
import { RegisterUseCase } from "../../../domain/auth/use-cases/register.use-case";
import { RequestUtils } from "@common/utils";


@ApiTags("Authentication")
@Controller({ path: "auth", version: "1" })
export class AuthController {
  constructor(private readonly registerUseCase: RegisterUseCase) {}

  @Post("register")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: "Register new user",
    description: `
    **User Registration Flow**

    Creates a new user account with email verification required.

    **Process:**
    1. Validates user input (email format, password strength, required fields)
    2. Checks if email/phone already exists in system
    3. Creates user account with hashed password
    4. Generates email verification token
    5. Returns user data and verification reference

    **Email Verification:**
    - \`email_verification_required\` will always be \`true\`
    - Use the \`verification_reference\` to verify email (separate endpoint)
    - **Development/Staging:** verification_reference returns \`"123456"\` (fixed for testing)
    - **Production:** verification_reference is dynamically generated

    **Response Structure:**
    - **Success:** Returns gRPC response structure (pass-through from auth service)
    - **Errors:** Transformed to gateway HTTP format by exception filter

    **Next Steps for Frontend:**
    1. Show success message to user
    2. Navigate to email verification screen
    3. Use \`verification_reference\` for email verification API call
    4. Display user's email for reference

    **Error Handling:**
    - \`400\`: Validation errors (email format, password requirements, missing fields)
    - \`409\`: Email already registered
    - \`500\`: Internal server error
    `,
  })
//   @ApiResponse({
//     status: HttpStatus.CREATED,
//     description: "User registered successfully",
//     type: RegisterResponseDto,
//   })
  async register(
    @Body() registerDto: RegisterDto,
    @Req() req: Request
  ): Promise<any> {
    return this.registerUseCase.execute(
      RequestUtils.enrichRequest(registerDto, req.headers),
    );
  }
}