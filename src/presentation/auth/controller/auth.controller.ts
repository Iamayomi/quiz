import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Request } from "express";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import {
  ChangePasswordDto,
  ForgotPasswordDto,
  LoginDto,
  LogoutDto,
  OAuthSigninDto,
  RefreshTokenDto,
  RegisterDto,
  ResendVerificationDto,
  ResetPasswordDto,
  RevokeSessionDto,
  ValidateTokenDto,
  VerifyOtpDto,
} from "../dto";
import { HttpUserId, Message, RequestUtils } from "@/common";
import {
  VerifyOtpUseCase,
  RegisterUseCase,
  ForgotPasswordUseCase,
  ResendVerificationUseCase,
  LogoutUseCase,
  LoginUseCase,
  ResetPasswordUseCase,
  ChangePasswordUseCase,
  RevokeSessionUseCase,
  RefreshTokenUseCase,
  ValidateTokenUseCase,
  GoogleSigninUseCase,
  AppleSigninUseCase,
} from "@/domain/auth";
import { BearerTokenGuard } from "@/infrastructure/auth";

@ApiTags("Authentication")
@Message()
@Controller({ path: "auth", version: "1" })
export class AuthController {
  constructor(
    private readonly registerUseCase: RegisterUseCase,
    private readonly authVerifyOtpUseCase: VerifyOtpUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly logoutUseCase: LogoutUseCase,
    private readonly googleSigninUseCase: GoogleSigninUseCase,
    private readonly appleSigninUseCase: AppleSigninUseCase,
    private readonly forgotPasswordUseCase: ForgotPasswordUseCase,
    private readonly resendVerificationUseCase: ResendVerificationUseCase,
    private readonly resetPasswordUseCase: ResetPasswordUseCase,
    private readonly changePasswordUseCase: ChangePasswordUseCase,
    private readonly revokeSessionUseCase: RevokeSessionUseCase,
    private readonly refreshTokenUseCase: RefreshTokenUseCase,
    private readonly validateTokenUseCase: ValidateTokenUseCase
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
- **Success:** Returns response structure (pass-through from auth service)
- **Errors:**  Returns HTTP format by exception filter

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
      RequestUtils.enrichRequest(registerDto, req.headers)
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
- **Errors:** Returns HTTP format by exception filter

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
    description: "OTP verified successfully",
  })
  async verifyOtp(@Body() verifyOtpDto: VerifyOtpDto): Promise<any> {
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
- **Errors:** Returns HTTP format by exception filter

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
  async login(@Body() loginDto: LoginDto, @Req() req: Request): Promise<any> {
    return this.loginUseCase.execute(
      RequestUtils.enrichRequest(
        {
          identifier: loginDto.identifier,
          password: loginDto.password,
          require_otp: loginDto.require_otp,
        },
        req.headers
      )
    );
  }

  @Message("Google User sign successfully")
  @Post("signin/google")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "User sign in via Google",
    description: `
**Google Signin Flow**

Authenticates a user with Firebase Google OAuth.

**Process:**
1. Verifies Firebase ID token
2. Fetches or creates user in backend if first-time login
3. Checks account status (active/suspended)
4. Restricts admin portal access if required
5. Generates JWT access and refresh tokens
6. Creates secure session with device info
7. Returns user data, tokens, and session information

**Response Structure:**
- **Success:** Returns user data, JWT tokens, and session
- **Errors:** Returns HTTP status according to exception filter

**Security Features:**
- Uses Firebase verification for secure OAuth login
- JWT tokens with configurable expiration
- Session tracking with device info and IP logging

**Next Steps for Frontend:**
1. Store tokens securely, redirect to dashboard
2. Update user state with authenticated user data
3. Set up token refresh mechanism

**Error Handling:**
- \`400\`: Invalid/missing Firebase ID token
- \`401\`: Unauthorized, invalid token
- \`403\`: Account suspended, email not verified, or inactive
- \`500\`: Internal server error
    `,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Google Signin successful",
  })
  async googleLogin(@Body() googleSigninDto: OAuthSigninDto) {
    return this.googleSigninUseCase.execute(googleSigninDto);
  }

  @Message("Apple User sign successfully")
  @Post("signin/apple")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "User sign in via Apple",
    description: `
**Apple Signin Flow**

Authenticates a user with Firebase Apple OAuth.

**Process:**
1. Verifies Firebase ID token
2. Fetches or creates user in backend if first-time login
3. Checks account status (active/suspended)
4. Restricts admin portal access if required
5. Generates JWT access and refresh tokens
6. Creates secure session with device info
7. Returns user data, tokens, and session information

**Response Structure:**
- **Success:** Returns user data, JWT tokens, and session
- **Errors:** Returns HTTP status according to exception filter

**Security Features:**
- Uses Firebase verification for secure OAuth login
- JWT tokens with configurable expiration
- Session tracking with device info and IP logging

**Next Steps for Frontend:**
1. Store tokens securely, redirect to dashboard
2. Update user state with authenticated user data
3. Set up token refresh mechanism

**Error Handling:**
- \`400\`: Invalid/missing Firebase ID token
- \`401\`: Unauthorized, invalid token
- \`403\`: Account suspended, email not verified, or inactive
- \`500\`: Internal server error
    `,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Google Signin successful",
  })
  async appleLogin(@Body() appleSigninDto: OAuthSigninDto) {
    return this.appleSigninUseCase.execute(appleSigninDto);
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
- **Errors:** Returns HTTP format by exception filter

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
  @ApiBearerAuth("JWT-auth")
  @UseGuards(BearerTokenGuard)
  async logout(
    @Body() logoutDto: LogoutDto,
    @HttpUserId() userId: string
  ): Promise<any> {
    return this.logoutUseCase.execute({
      user_id: userId,
      session_id: logoutDto.session_id,
      revoke_all_sessions: logoutDto.revoke_all_sessions ?? false,
    });
  }

  @Message("Forgot password successfully")
  @Post("forgot-password")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Forgot password",
    description: `
**Forgot Password Flow**

Initiates password reset process by sending reset instructions to user's email.

**Process:**
1. Validates email format and checks if user exists
2. Generates secure reset reference and OTP
3. Sends password reset email with instructions
4. Returns reset reference for tracking

**Response Structure:**
- **Success:** Returns reset reference and timestamp
- **Errors:** Returns HTTP format by exception filter

**Development/Staging Notes:**
- Reset emails are sent to configured test email service
- **Production:** Uses production email service (SendGrid, SES, etc.)

**Next Steps for Frontend:**
1. Show success message to user
2. Navigate to "check email" screen
3. Wait for user to click reset link or enter OTP
4. Use reset reference for password reset API call

**Error Handling:**
- \`400\`: Invalid email format or missing email
- \`404\`: Email address not found in system
- \`429\`: Too many reset attempts
- \`500\`: Internal server error
    `,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Reset instructions sent successfully",
  })
  async forgotPassword(
    @Body() forgotPasswordDto: ForgotPasswordDto
  ): Promise<any> {
    return this.forgotPasswordUseCase.execute(forgotPasswordDto);
  }

  @Message("Verification resent successfully")
  @Post("resend-verification")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Resend verification code",
    description: `
**Resend Verification Flow**

Resends verification code (OTP) to user's email.

**Process:**
1. Validates email
2. Checks if user exists in the system
3. Generates new OTP/verification code
4. Sends verification via email
5. Returns new verification reference

**Response Structure:**
- **Success:** Returns new OTP reference and timestamp
- **Errors:** Returns HTTP format by exception filter

**Usage Scenarios:**
- User didn't receive initial verification email
- Previous verification code expired
- User requested new verification code

**Next Steps for Frontend:**
1. Show success message to user
2. Navigate to verification screen if not already there
3. Use new \`otp_reference\` for verification API call
4. Start new countdown timer for OTP expiration

**Error Handling:**
- \`400\`: Invalid email format or missing email
- \`404\`: Email not found in system
- \`429\`: Too many resend attempts
- \`500\`: Internal server error
    `,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Verification code resent successfully",
  })
  async resendVerification(
    @Body() resendVerificationDto: ResendVerificationDto
  ): Promise<any> {
    return this.resendVerificationUseCase.execute(resendVerificationDto);
  }

  @Message("Password reset successfully")
  @Post("reset-password")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Reset password",
    description: `
**Reset Password Flow**

Completes password reset process using the verified reset reference returned by OTP verification.

**Process:**
1. Validates reset reference and new password format
2. Checks if reference has a verified OTP and is not expired
3. Updates user's password with new secure hash
4. Invalidates reset reference after successful reset
5. Optionally logs out all existing sessions

**Response Structure:**
- **Success:** Returns timestamp of password reset
- **Errors:** Returns HTTP format by exception filter

**Security Features:**
- Reset tokens expire after configurable time (15-30 minutes)
- Tokens are single-use only
- New password is hashed with bcrypt
- All existing sessions can be invalidated

**Next Steps for Frontend:**
1. Show success message
2. Redirect to login page
3. Clear any stored authentication data
4. Prompt user to login with new password

**Error Handling:**
- \`400\`: Invalid token format, weak password, or validation errors
- \`401\`: Invalid or expired reset reference
- \`404\`: Reset reference not found
- \`500\`: Internal server error
    `,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Password reset successfully",
  })
  async resetPassword(
    @Body() resetPasswordDto: ResetPasswordDto
  ): Promise<any> {
    const { reset_reference, new_password } = resetPasswordDto;

    if (!reset_reference) {
      throw new BadRequestException("reset_reference is required");
    }

    if (!new_password) {
      throw new BadRequestException("new_password is required");
    }

    return this.resetPasswordUseCase.execute(resetPasswordDto);
  }

  @Message("Password changed successfully")
  @Post("change-password")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Change password",
    description: `
**Change Password Flow**

Allows authenticated users to change their password with current password verification.

**Process:**
1. Validates current password and new password format
2. Verifies user's current password against database
3. Ensures new password meets security requirements
4. Updates password with new secure hash
5. Optionally logs out other sessions (keep current)

**Response Structure:**
- **Success:** Returns timestamp of password change
- **Errors:** Returns HTTP format by exception filter

**Security Features:**
- Requires current password verification
- New password strength validation
- Secure password hashing with bcrypt
- Session management options

**Authentication Required:**
- User must be logged in (JWT Bearer token required in Authorization header)
- User ID automatically extracted from authenticated JWT token (Google Cloud standard)
- No need to provide user_id in request body

**Next Steps for Frontend:**
1. Show success message
2. Keep user logged in (current session)
3. Update UI to reflect password change
4. Optionally prompt for re-authentication

**Error Handling:**
- \`400\`: Invalid current password, weak new password, validation errors
- \`401\`: Invalid current password or missing/invalid JWT token
- \`403\`: Insufficient permissions or account restrictions
- \`404\`: User not found
- \`500\`: Internal server error
    `,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Password changed successfully",
  })
  @ApiBearerAuth("JWT-auth")
  @UseGuards(BearerTokenGuard)
  async changePassword(
    @Body() changePasswordDto: ChangePasswordDto,
    @HttpUserId() userId: string
  ): Promise<any> {
    return this.changePasswordUseCase.execute({
      ...changePasswordDto,
      user_id: userId, // Override with authenticated user ID
    });
  }

  @Message("Revoke a user session Successfully")
  @Post("revoke-session")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Revoke a user session",
    description: `
**Session Revocation Flow**

Revokes active user session and invalidates associated tokens.

**Process:**
1. Validates session identifier and revocation parameters
2. Locates active session in session store
3. Invalidates JWT refresh token
4. Removes session from active session tracking
5. Updates user's session history for security audit

**Response Structure:**
- **Success:** Returns revocation confirmation and timestamp
- **Errors:** Returns HTTP format by exception filter

**Usage Scenarios:**
- User logout from specific device
- Admin force logout for security
- Session cleanup after password change
- Device management operations

**Security Features:**
- Immediate token invalidation
- Session audit trail maintenance
- Cross-device session management
- Security event logging

**Next Steps for Frontend:**
1. Clear local authentication data
2. Redirect to login screen
3. Update device/session management UI
4. Show success confirmation message

**Error Handling:**
- \`400\`: Invalid session ID or malformed request
- \`404\`: Session not found or already revoked
- \`429\`: Too many revocation attempts
- \`500\`: Internal server error
    `,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Revoke a user session successfully",
  })
  async revokeSession(
    @Body() revokeSessionDto: RevokeSessionDto
  ): Promise<any> {
    return this.revokeSessionUseCase.execute(revokeSessionDto);
  }

  @Message("Token refreshed successfully")
  @Post("refresh-token")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Refresh access token",
    description: `
**Token Refresh Flow**

Refreshes JWT access token using valid refresh token with enhanced security.

**Process:**
1. Validates refresh token signature and expiration
2. Verifies refresh token against session store
3. Checks user account status and permissions
4. Generates new access and refresh tokens (token rotation)
5. Blacklists old refresh token for security
6. Updates session with new token information
7. Returns fresh authentication tokens

**Token Rotation Security:**
- Old refresh token is immediately blacklisted
- New refresh token issued with extended expiration
- Session data updated with device tracking
- All tokens include correlation ID for request tracing

**Request Requirements:**
- Valid refresh token (not expired or blacklisted)
- Active user session
- User account must be active and verified

**Response Structure:**
- **Success:** Returns new access_token and refresh_token
- **Errors:** Specific error codes for different failure scenarios

**Security Features:**
- Token rotation prevents token reuse attacks
- Device fingerprinting for session validation
- IP address tracking for security monitoring
- Automatic blacklisting of compromised tokens

**Frontend Integration:**
1. Store new tokens securely (replace old ones)
2. Update Authorization headers for future requests
3. Reset token refresh timers/schedulers
4. Handle token refresh in interceptors/middleware

**Error Handling:**
- \`401\`: Invalid, expired, or blacklisted refresh token
- \`403\`: User account inactive, suspended, or deleted
- \`404\`: Session not found or expired
- \`429\`: Too many refresh attempts (rate limiting)
- \`500\`: Internal server error
    `,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Token refreshed successfully",
  })
  async refreshToken(
    @Body() refreshTokenDto: RefreshTokenDto,
    @Req() req: Request
  ): Promise<any> {
    const refreshRequest = RequestUtils.enrichRequest(
      { refresh_token: refreshTokenDto.refresh_token },
      req.headers
    );
    return this.refreshTokenUseCase.execute(refreshRequest);
  }

  @Message("Validate access token Successfully")
  @Post("validate-token")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Validate access token and resolve session",
    description: `
**Token Validation Flow**

Validates JWT access token and resolves associated user session information.

**Process:**
1. Validates JWT token format and signature
2. Checks token expiration and validity
3. Resolves user session from token claims
4. Returns user data and session information
5. Verifies token has not been revoked

**Response Structure:**
- **Success:** Returns user data, session info, and token validation status
- **Errors:** Returns HTTP format by exception filter

**Usage Scenarios:**
- API gateway token validation
- Middleware authentication checks
- Session verification for protected routes
- User context resolution from tokens

**Next Steps for Frontend:**
1. Use returned user data for UI personalization
2. Update application state with session information
3. Handle token refresh if needed
4. Store validated session context

**Error Handling:**
- \`400\`: Invalid token format or malformed request
- \`401\`: Expired token, invalid signature, or revoked token
- \`404\`: Token not found or user session not found
- \`500\`: Internal server error
    `,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Validate access token successfully",
  })
  async validateToken(
    @Body() validateTokenDto: ValidateTokenDto
  ): Promise<any> {
    return this.validateTokenUseCase.execute(validateTokenDto);
  }
}
