import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import {
  AdminDeleteUserUseCase,
  AdminGetUsersUseCase,
  AdminGetUserUseCase,
  AdminSoftDeleteUserUseCase,
  AdminUpdateUserUseCase,
  AdminGetDashboardStatsUseCase,
  AdminGetStudentDashboardUseCase,
  SuperAdminUpdateUserUseCase,
  GetUsersByRoleUseCase,
} from "@/domain/user/use-cases";
import { HttpUserId, Message, RequireRoles, Role } from "@/common";
import { BearerTokenGuard, RolesGuard } from "@/infrastructure/auth";
import {
  AdminGetUsersDto,
  AdminDeleteUserDto,
  InviteAdminDto,
  AdminGetUserDto,
  AdminUpdateUserDto,
  SuperAdminUpdateUserDto,
  AdminGetUsersByRoleDto,
} from "../dto";
import { InviteAdminUseCase } from "@/domain/auth";

@ApiTags("Admin User")
@Controller({ path: "admin", version: "1" })
@ApiBearerAuth("JWT-auth")
export class AdminController {
  constructor(
    private readonly adminGetUsersUseCase: AdminGetUsersUseCase,
    private readonly inviteAdminUseCase: InviteAdminUseCase,
    private readonly adminSoftDeleteUserUseCase: AdminSoftDeleteUserUseCase,
    private readonly adminDeleteUserUseCase: AdminDeleteUserUseCase,
    private readonly adminGetUserUseCase: AdminGetUserUseCase,
    private readonly adminUpdateUserUseCase: AdminUpdateUserUseCase,
    private readonly adminGetDashboardStatsUseCase: AdminGetDashboardStatsUseCase,
    private readonly adminGetStudentDashboardUseCase: AdminGetStudentDashboardUseCase,
    private readonly superAdminUpdateUserUseCase: SuperAdminUpdateUserUseCase,
    private readonly getUsersByRoleUseCase: GetUsersByRoleUseCase
  ) { }

  @Message("Get users successfully")
  @Get("users")
  @HttpCode(HttpStatus.OK)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({
    summary: "(Admin) Retrieve paginated users",
    description: `
Fetches users with optional filters, search, sorting, and pagination.

**Filters supported:**
- Role
- Email verification
- Status
- Created date range
- Include soft-deleted users

**Sorting:**
- Any column with ASC/DESC

**Security:**
- JWT protected
- Admin roles only

**Response:**
- Paginated list of users
- Total count
- Filtered count
- Sorting applied
- Soft-deleted users included
`,
  })
  @ApiResponse({ status: HttpStatus.OK })
  async getMe(@Query() query: AdminGetUsersDto): Promise<any> {
    return this.adminGetUsersUseCase.execute(query);
  }

  @Message("Users fetched successfully")
  @Get("users/by-role")
  @HttpCode(HttpStatus.OK)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({
    summary: "(Admin) Get users by role",
    description: `
Fetches users filtered by a specific role.

**Filters supported:**
- Role (required)
- Include soft-deleted users

**Pagination:**
- page
- limit

**Security:**
- JWT protected
- Admin roles only
`,
  })
  @ApiResponse({ status: HttpStatus.OK })
  async getUsersByRole(@Query() query: AdminGetUsersByRoleDto): Promise<any> {
    return this.getUsersByRoleUseCase.execute(query);
  }

  @Message("Admin dashboard stats fetched successfully")
  @Get("dashboard")
  @HttpCode(HttpStatus.OK)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({
    summary: "(Admin) Get dashboard stats",
    description: `
Fetches summary counts for the admin dashboard:

- Active subscriptions

Use the student, exam, and payment dashboard endpoints for focused stats.
`,
  })
  @ApiResponse({ status: HttpStatus.OK })
  async getDashboardStats(): Promise<any> {
    return this.adminGetDashboardStatsUseCase.execute();
  }

  @Message("Student dashboard stats fetched successfully")
  @Get("dashboard/students")
  @HttpCode(HttpStatus.OK)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({
    summary: "(Admin) Get student dashboard stats",
    description: `
Fetches student-related summary counts:

- Total students
- Active students
- Premium users
- Suspended students
`,
  })
  @ApiResponse({ status: HttpStatus.OK })
  async getStudentDashboardStats(): Promise<any> {
    return this.adminGetStudentDashboardUseCase.execute();
  }

  @Message("Admin invite created successfully")
  @Post("user/invite")
  @HttpCode(HttpStatus.CREATED)
  @RequireRoles(Role.SYSTEM_ADMIN)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @ApiOperation({
    summary: "(Admin) Invite a new admin user",
    description:
      "Allows a system administrator to invite a new admin or support user to the Elevot back office.",
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: "Admin invite created successfully",
  })
  async inviteAdmin(
    @Body() inviteDto: InviteAdminDto,
    @HttpUserId() inviterId: string
  ): Promise<any> {
    return this.inviteAdminUseCase.execute({
      ...inviteDto,
      invited_by: inviterId,
    });
  }

  @Message("Account deleted successfully")
  @Delete("user/:user_id")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.SYSTEM_ADMIN, Role.ADMIN)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @ApiOperation({
    summary: "(Admin) Soft Delete User account",
    description: `
  Soft deletes the authenticated user's account after password confirmation.

  **Flow:**
  1. Validates JWT access token
  2. Soft deletes user account

  **Important:**
  - Account is NOT permanently deleted

  **Errors:**
  - \`401\`: Unauthorized
  - \`404\`: User not found
  - \`500\`: Internal server error
  `,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Account deleted successfully",
  })
  async deleteAccount(@Param() payload: AdminDeleteUserDto) {
    return this.adminSoftDeleteUserUseCase.execute(payload);
  }

  @Message("Admin Deleted Account permanently successfully")
  @Delete("user/super-admin/:user_id")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.SYSTEM_ADMIN)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @ApiOperation({
    summary: "(Super-Admin) Delete User account permanently",
    description: `
  Soft deletes the authenticated user's account after password confirmation.

  **Flow:**
  1. Validates JWT access token
  2. Permanently deletes user account

  **Important:**
  - Account is permanently deleted

  **Errors:**
  - \`401\`: Unauthorized
  - \`404\`: User not found
  - \`500\`: Internal server error
  `,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Admin deleted Account permanently successfully",
  })
  async delAccount(@Param() payload: AdminDeleteUserDto) {
    return this.adminDeleteUserUseCase.execute(payload);
  }

  @Message("Admin Get user successfully")
  @Get("user/:user_id")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.SYSTEM_ADMIN, Role.ADMIN)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @ApiOperation({
    summary: "(Admin) Get user's profile",
    description: `
  Returns the user's profile information.

  **Process:**
  1. Validates the JWT access token from the Authorization header
  2. Retrieves user profile data from the database
  3. Returns normalized user information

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
  @ApiResponse({
    status: HttpStatus.OK,
    description: "User retrieved successfully",
  })
  async adminGetUser(@Param() adminGetUserDto: AdminGetUserDto): Promise<any> {
    return this.adminGetUserUseCase.execute(adminGetUserDto);
  }

  @Message("Admin Update user successfully")
  @Patch("user")
  @RequireRoles(Role.ADMIN)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @ApiOperation({
    summary: "(Admin) update user",
    description: `

    Allows an admin to update user profile details.

    **Flow:**
    1. Validates the JWT access token from the Authorization header
    2. Updates user profile data in the database
    3. Returns normalized user information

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
    - User can only update their own profile
    `,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "User updated successfully",
  })
  async updateUser(
    @Body() adminUpdateUserDto: AdminUpdateUserDto
  ): Promise<any> {
    return await this.adminUpdateUserUseCase.execute(adminUpdateUserDto);
  }

  @Message("Super Admin Update user successfully")
  @Patch("user/super-admin")
  @RequireRoles(Role.SYSTEM_ADMIN)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @ApiOperation({
    summary: "(Super Admin) update user",
    description: `

    Allows a super admin to update user profile details.

    **Flow:**
    1. Validates the JWT access token from the Authorization header
    2. Updates user profile data in the database
    3. Returns normalized user information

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
    - User can only update their own profile
    `,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "User updated successfully",
  })
  async updateSuperAdminUser(
    @Body() superAdminUpdateUserDto: SuperAdminUpdateUserDto
  ): Promise<any> {
    return await this.superAdminUpdateUserUseCase.execute(
      superAdminUpdateUserDto
    );
  }
}
