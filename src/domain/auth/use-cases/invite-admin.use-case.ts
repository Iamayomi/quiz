import { BadRequestException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { User, UserRepository } from '@/infrastructure';
import { InviteAdminDto } from '@/presentation/auth/dto';
import { NormalizationUtil, PasswordUtils, PROFILE_IMGS_COLLECTIONS_LIST, PROFILE_IMGS_NAME_LIST, Role, StructuredLogger, UserRole, UserStatus } from '@/common';

@Injectable()
export class InviteAdminUseCase {
  private readonly logger = new StructuredLogger(InviteAdminUseCase.name);
  private readonly passwordUtils = new PasswordUtils();

  constructor(
    private readonly userRepository: UserRepository,
    private readonly configService: ConfigService,
  ) { }

  async execute(
    payload: InviteAdminDto,
  ): Promise<any> {
    const inviter = await this.userRepository.findById(
      payload.invited_by!,
    );
    if (!inviter) {
      throw new Error('Inviter not found');
    }

    if (!this.isSystemAdmin(inviter.roles || [])) {
      throw new UnauthorizedException(
        'System administrator privileges required to invite admins',
      );
    }

    const email = payload.email.toLowerCase();
    const roleKey = (payload.role || 'ADMIN').toUpperCase();
    const portalRole = this.mapInviteRole(roleKey);

    await this.ensureInviteAllowed(email);

    const fullName = this.normalizeName(payload.full_name);

    const phoneNumber = this.normalizePhoneNumber(payload.phone_number);

    const temporaryPassword = this.generateTemporaryPassword();

    const hashedPassword = await this.passwordUtils.hashPassword(temporaryPassword);

    // const existingUser = await this.userRepository.findByEmail(email);

    const savedUser = await this.createAdminUser(
      email,
      hashedPassword.hash,
      portalRole,
      fullName,
      phoneNumber,
    );

    this.logger.info('Admin invite created', {
      email: savedUser.email,
      role: portalRole,
      invited_by: inviter.id,
      full_name: savedUser.fullName,
    });

    return {
      user: savedUser,
      temporary_password: temporaryPassword,
      payload,
    };
  }

  private async ensureInviteAllowed(email: string): Promise<void> {

    const existingUser = await this.userRepository.findByEmail(email);
    if (!existingUser) {
      return;
    }

    const allowedStatuses = new Set<UserStatus>([
      UserStatus.INVITED,
      UserStatus.PASSWORD_SET,
    ]);

    if (!allowedStatuses.has(existingUser.status)) {
      throw new BadRequestException('An account for this email already exists')
    }
  }

  private isSystemAdmin(roles: UserRole[]): boolean {
    return roles.includes(UserRole.SYSTEM_ADMIN);
  }

  private mapInviteRole(role: string): UserRole {
    if (role === 'ADMIN') {
      return UserRole.ADMIN_PORTAL_ADMIN;
    }

    if (role === 'SUPPORT') {
      return UserRole.ADMIN_PORTAL_SUPPORT;
    }

    throw new UnauthorizedException('Unsupported admin invite role');
  }

  private createAdminUser(
    email: string,
    passwordHash: string,
    portalRole: UserRole,
    fullName: string,
    phoneNumber?: string,
  ) {
    return this.userRepository.create({
      email: email,
      fullName: fullName,
      phone: phoneNumber || this.generatePlaceholderPhone(),
      status: UserStatus.INVITED,
      isEmailVerified: true,
      passwordHash: passwordHash,
      roles: [portalRole],
      department: '',
      avatarUrl: `https://api.dicebear.com/6.x/${PROFILE_IMGS_COLLECTIONS_LIST[Math.floor(Math.random() * PROFILE_IMGS_COLLECTIONS_LIST?.length)]}/svg?seed=${PROFILE_IMGS_NAME_LIST[Math.floor(Math.random() * PROFILE_IMGS_NAME_LIST?.length)]}` || null,
    });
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
      .padStart(7, '0');
    return `0803${random}`;
  }

  private generateTemporaryPassword(): string {
    const adminConfig = this.configService.get('admin', { infer: true });
    const configuredPassword = adminConfig?.default_temp_password;

    if (configuredPassword) {
      return configuredPassword;
    }

    const nodeEnv =
      this.configService.get('app', { infer: true })?.node_env || 'development';
    if (nodeEnv !== 'production') {
      return 'AdminTemp#123';
    }

    const length = adminConfig?.temp_password_length;
    const targetLength = length && length >= 8 ? length : 12;
    const charset =
      'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%';

    let password = '';
    for (let i = 0; i < targetLength; i += 1) {
      const index = Math.floor(Math.random() * charset.length);
      password += charset[index];
    }

    return password;
  }
}
