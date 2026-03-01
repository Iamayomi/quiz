import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NotificationService, UserRepository } from "@/infrastructure";
import {
  AuthProvider,
  DepartmentType,
  NormalizationUtil,
  PasswordUtils,
  PROFILE_IMGS_COLLECTIONS_LIST,
  PROFILE_IMGS_NAME_LIST,
  Role,
  StructuredLogger,
  UserStatus,
  DEFAULT_LANGUAGE,
} from "@/common";
import { InviteAdminDto } from "@/presentation/admin/dto";
import {
  createAlreadyExistsError,
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  createPermissionDeniedError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";
import { User } from "@/domain/user/entities";

@Injectable()
export class InviteAdminUseCase {
  private readonly logger = new StructuredLogger(InviteAdminUseCase.name);
  private readonly passwordUtils = new PasswordUtils();

  constructor(
    private readonly userRepository: UserRepository,
    private readonly configService: ConfigService,
    private readonly notificationService: NotificationService
  ) {}

  async execute(payload: InviteAdminDto): Promise<any> {
    try {
      if (!payload.invited_by) {
        this.logger.warn("Admin invite failed: Missing invited_by in payload", {
          invited_by: payload.invited_by,
        });
        return ResponseBuilder.error(createRequiredError("invited_by"));
      }

      if (!payload.email) {
        this.logger.warn("Admin invite failed: Missing email in payload", {
          email: payload.email,
        });
        return ResponseBuilder.error(createRequiredError("email"));
      }

      if (!payload.full_name) {
        this.logger.warn("Admin invite failed: Missing full_name in payload", {
          full_name: payload.full_name,
        });
        return ResponseBuilder.error(createRequiredError("full_name"));
      }

      const inviter = await this.userRepository.findById(payload.invited_by);
      if (!inviter) {
        this.logger.warn("Admin invite failed: Inviter not found", {
          invited_by: payload.invited_by,
        });
        return ResponseBuilder.error(
          createNotFoundError("Inviter", "invited_by")
        );
      }

      if (!this.isSystemAdmin(inviter.roles || [])) {
        this.logger.warn(
          "Admin invite failed: Inviter lacks system administrator privileges",
          {
            invited_by: payload.invited_by,
            roles: inviter.roles,
          }
        );
        return ResponseBuilder.error(
          createPermissionDeniedError(
            "System administrator privileges required to invite admins",
            "roles"
          )
        );
      }

      const email = payload.email.toLowerCase();
      const roleKey = (payload.role || "ADMIN").toUpperCase();
      const portalRole = this.mapInviteRole(roleKey);

      if (!portalRole) {
        return ResponseBuilder.error(
          createBadRequestError("Unsupported admin invite role", "role")
        );
      }

      const inviteError = await this.ensureInviteAllowed(email);
      if (inviteError) {
        return ResponseBuilder.error(inviteError);
      }

      const fullName = this.normalizeName(payload.full_name);

      const phoneNumber = this.normalizePhoneNumber(payload.phone_number);

      const temporaryPassword = this.generateTemporaryPassword();

      const hashedPassword =
        await this.passwordUtils.hashPassword(temporaryPassword);

      const savedUser = await this.createAdminUser(
        email,
        hashedPassword.hash,
        portalRole,
        fullName ?? payload.full_name,
        phoneNumber
      );

      await this.notificationService.dispatchEvent({
        eventKey: "admin.invite",
        userId: savedUser.id!,
        variables: {
          APP_NAME: "Elevot",
          FULL_NAME: savedUser.fullName,
          ROLE: this.formatRoleLabel(portalRole),
          INVITER_NAME: inviter.fullName ?? "Admin",
          TEMP_PASSWORD: temporaryPassword,
        },
        metadata: {
          invited_by: inviter.id,
          role: portalRole,
        },
      });

      this.logger.info("Admin invite created", {
        email: savedUser.email,
        role: portalRole,
        invited_by: inviter.id,
        full_name: savedUser.fullName,
      });

      return ResponseBuilder.success(
        {
          user: savedUser.toJSON(),
          temporary_password: temporaryPassword,
          payload,
        },
        "Admin invite created successfully",
        201
      );
    } catch (error) {
      this.logger.error(
        "Failed to create admin invite",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error(
        createInternalError("Failed to invite admin")
      );
    }
  }

  private async ensureInviteAllowed(email: string) {
    const existingUser = await this.userRepository.findByEmail(email);
    if (!existingUser) {
      return null;
    }

    const allowedStatuses = new Set<UserStatus>([
      UserStatus.INVITED,
      UserStatus.PASSWORD_SET,
    ]);

    if (!allowedStatuses.has(existingUser.status)) {
      return createAlreadyExistsError(
        "User",
        "email",
        "An account for this email already exists"
      );
    }

    return null;
  }

  private formatRoleLabel(role: Role): string {
    if (role === Role.ADMIN_PORTAL_ADMIN) return "Admin";
    if (role === Role.ADMIN_PORTAL_SUPPORT) return "Support";
    return role;
  }

  private isSystemAdmin(roles: Role[]): boolean {
    return roles.includes(Role.SYSTEM_ADMIN);
  }

  private mapInviteRole(role: string): Role | null {
    if (role === "ADMIN") {
      return Role.ADMIN_PORTAL_ADMIN;
    }

    if (role === "SUPPORT") {
      return Role.ADMIN_PORTAL_SUPPORT;
    }

    return null;
  }

  private async createAdminUser(
    email: string,
    passwordHash: string,
    portalRole: Role,
    fullName: string,
    phoneNumber?: string
  ) {
    const userEntity = User.create({
      email,
      full_name: fullName,
      username: email.split("@")[0],
      phone: phoneNumber || this.generatePlaceholderPhone(),
      roles: [portalRole],
      avatar_url:
        `https://api.dicebear.com/6.x/${PROFILE_IMGS_COLLECTIONS_LIST[Math.floor(Math.random() * PROFILE_IMGS_COLLECTIONS_LIST?.length)]}/svg?seed=${PROFILE_IMGS_NAME_LIST[Math.floor(Math.random() * PROFILE_IMGS_NAME_LIST?.length)]}` ||
        null,
      password_hash: passwordHash,
      is_email_verified: true,
      status: UserStatus.INVITED,
      year_of_exams: null,
      department: DepartmentType.SCIENCE,
      provider: AuthProvider.EMAIL,
      provider_id: null,
      language: DEFAULT_LANGUAGE,
      appearance: null,
      is_subscribed: false,
      last_login_at: null,
    });

    return this.userRepository.createEntity(userEntity);
  }

  private mergeRoles(existing: Role[], role: Role): Role[] {
    if (existing.includes(role)) {
      return existing;
    }

    return [...existing, role];
  }

  private capitalize(value: string): string {
    return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
  }

  private normalizeName(value?: string): string | undefined {
    const trimmed = value?.trim();
    if (!trimmed) {
      return undefined;
    }
    return this.capitalize(trimmed);
  }

  private normalizePhoneNumber(value?: string): string | undefined {
    if (!value) {
      return undefined;
    }
    const trimmed = value.trim();
    if (!trimmed) {
      return undefined;
    }
    return NormalizationUtil.normalizePhone(trimmed) || trimmed;
  }

  private generatePlaceholderPhone(): string {
    const random = Math.floor(Math.random() * 10_000_000)
      .toString()
      .padStart(7, "0");
    return `0803${random}`;
  }

  private generateTemporaryPassword(): string {
    const adminConfig = this.configService.get("admin", { infer: true });
    const configuredPassword = adminConfig?.default_temp_password;

    if (configuredPassword) {
      return configuredPassword;
    }

    const nodeEnv =
      this.configService.get("app", { infer: true })?.node_env || "development";
    if (nodeEnv !== "production") {
      return "AdminTemp#123";
    }

    const length = adminConfig?.temp_password_length;
    const targetLength = length && length >= 8 ? length : 12;
    const charset =
      "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%";

    let password = "";
    for (let i = 0; i < targetLength; i += 1) {
      const index = Math.floor(Math.random() * charset.length);
      password += charset[index];
    }

    return password;
  }
}
