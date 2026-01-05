import { Body, Controller, HttpCode, HttpStatus, Post, Req, UseGuards } from "@nestjs/common";
import { Request } from "express";
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { LoginDto, LogoutDto, RegisterDto, VerifyOtpDto } from "../dto";
import { HttpBearerToken, HttpUserId, Message, RequestUtils } from "@/common";
import { VerifyOtpUseCase, RegisterUseCase } from "@/domain/auth";
import { LoginUseCase } from "@/domain/auth/use-cases/login.use-case";
import { LogoutUseCase } from "@/domain/auth/use-cases/logout.use-case";
import { BearerTokenGuard } from "@/infrastructure/auth";


@ApiTags("Authentication")
@Message()
@Controller({ path: "auth", version: "1" })
export class AuthController {
  constructor(private readonly registerUseCase: RegisterUseCase,
    private readonly authVerifyOtpUseCase: VerifyOtpUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly logoutUseCase: LogoutUseCase
  ) { }


  @Message("User register Successfully, OTP has been sent to your mail")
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
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: "User registered successfully",
  })
  async register(
    @Body() registerDto: RegisterDto,
    @Req() req: Request
  ): Promise<any> {
    return this.registerUseCase.execute(
      RequestUtils.enrichRequest(registerDto, req.headers),
    );
  }

  @Message("OTP verified successfully")
  @Post("verify-otp")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Verify OTP code",
    description: `
    **OTP Verification Flow**

    Verifies the 6-digit OTP code sent to user's email during registration or other processes.

    **Process:**
    1. Validates OTP reference and 6-digit code format
    2. Checks if OTP is valid and not expired (typically 5-10 minutes)
    3. Updates user's email verification status if successful
    4. May return authentication tokens for login OTP flows
    5. Returns updated user data upon successful verification

    **OTP Types Supported:**
    - **Email Verification:** Verifies email after registration
    - **Login Verification:** Two-factor authentication for login
    - **Password Reset:** Verifies identity and returns reset_password_reference

    **Response Structure:**
    - **Success:** Returns verification status, updated user data, and optional tokens
    - **Password Reset:** Includes reset_password_reference for the reset endpoint
    - **Errors:** Transformed to gateway HTTP format by exception filter

    **Development/Staging Notes:**
    - Fixed OTP code \`"123456"\` works for all verification references
    - **Production:** Dynamic OTP codes with proper expiration

    **Next Steps for Frontend:**
    1. Handle successful verification (redirect to appropriate screen)
    2. Store tokens if provided (login OTP flow)
    3. Update user state with verified email status
    4. Show success message to user

    **Error Handling:**
    - \`400\`: Invalid OTP format, missing fields, or malformed request
    - \`401\`: Invalid OTP code or expired OTP
    - \`404\`: OTP reference not found
    - \`429\`: Too many verification attempts
    - \`500\`: Internal server error
    `,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "OTP verified successfully - returns gRPC structure"
  })
  async verifyOtp(
    @Body() verifyOtpDto: VerifyOtpDto,
  ): Promise<any> {
    return this.authVerifyOtpUseCase.execute(verifyOtpDto);
  }

  @Message("User login successfully")
  @Post("login")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "User login",
    description: `
    **User Login Flow**

    Authenticates user with email and password, optionally with OTP verification.

    **Process:**
    1. Validates email format and password strength
    2. Verifies user credentials against database
    3. Checks if user account is active and email verified
    4. Generates JWT access and refresh tokens
    5. Creates secure session with device info
    6. Returns user data, tokens, and session information

    **OTP Support:**
    - Set \`require_otp\` to \`true\` for two-factor authentication
    - If OTP required: returns \`otp_required: true\` with \`otp_reference\`
    - Use returned \`otp_reference\` with verify-otp endpoint to complete login

    **Response Structure:**
    - **Success:** Returns user data, JWT tokens, and session information
    - **OTP Required:** Returns user data with \`otp_required: true\` and reference
    - **Errors:** Transformed to gateway HTTP format by exception filter

    **Security Features:**
    - Password hashing with bcrypt
    - JWT tokens with configurable expiration
    - Session tracking with device fingerprinting
    - IP address logging for security monitoring

    **Next Steps for Frontend:**
    1. **Regular Login:** Store tokens securely, redirect to dashboard
    2. **OTP Required:** Navigate to OTP verification screen
    3. Update user state with authenticated user data
    4. Set up token refresh mechanism

    **Error Handling:**
    - \`400\`: Invalid email format, missing fields, or validation errors
    - \`401\`: Invalid email/password combination
    - \`403\`: Account suspended, email not verified, or inactive account
    - \`429\`: Too many login attempts (rate limiting)
    - \`500\`: Internal server error
    `,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Login successful",
  })
  async login(
    @Body() loginDto: LoginDto,
    @Req() req: Request
  ): Promise<any> {

    return this.loginUseCase.execute(
      RequestUtils.enrichRequest(
        {
          identifier: loginDto.identifier,
          password: loginDto.password,
          require_otp: loginDto.require_otp,
        },
        req.headers
      ),
    );
  }

  @Message("User logout successfully")
  @Post("logout")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "User logout",
    description: `
    **User Logout Flow**

    Logs out the authenticated user by invalidating their session and optionally all sessions.

    **Process:**
    1. Validates the authenticated user's JWT token
    2. Revokes the current session or all sessions based on request parameters
    3. Blacklists JWT tokens to prevent further use
    4. Cleans up session data from Redis
    5. Returns logout confirmation with timestamp

    **Authentication Required:**
    - User must be logged in (JWT Bearer token required in Authorization header)
    - User ID automatically extracted from authenticated JWT token
    - Session ID can be optionally specified to logout specific session

    **Logout Options:**
    - **Current Session Only:** Default behavior if no parameters provided
    - **Specific Session:** Provide \`session_id\` to logout a particular session
    - **All Sessions:** Set \`revoke_all_sessions: true\` to logout from all devices

    **Response Structure:**
    - **Success:** Returns logout confirmation with timestamp
    - **Errors:** Transformed to gateway HTTP format by exception filter

    **Security Features:**
    - Immediate JWT token blacklisting
    - Session cleanup across all storage layers
    - Audit trail logging for security monitoring
    - Cross-device session management

    **Next Steps for Frontend:**
    1. Clear all stored authentication data (tokens, user data)
    2. Redirect user to login page
    3. Reset application state to unauthenticated
    4. Show logout success message if needed

    **Error Handling:**
    - \`400\`: Invalid request parameters or malformed request
    - \`401\`: Missing or invalid JWT token, session not found
    - \`403\`: Insufficient permissions for session management
    - \`404\`: User or session not found
    - \`500\`: Internal server error
    `,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Logout successful",
  })
  @UseGuards(BearerTokenGuard)
  @ApiBearerAuth('JWT-auth')
  async logout(
    @Body() logoutDto: LogoutDto,
    @HttpUserId() userId: string,
  ): Promise<any> {
    return this.logoutUseCase.execute(
      {
        user_id: userId,
        session_id: logoutDto.session_id,
        revoke_all_sessions: logoutDto.revoke_all_sessions ?? false,
      },
    );
  }
}