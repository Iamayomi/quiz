import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { StructuredLogger } from '../../../common/logging/structured-logger';
import { PasswordUtils, RequestUtils } from '../../../common/utils';
import { Role, UserRole } from '../../../common/enums/role.enum';
import { JwtGenerationService } from '../../../infrastructure/auth/jwt/jwt-generation.service';
import { SessionService } from '../../../infrastructure/auth/session/session.service';
import { StoreOtpUseCase } from '../../otp/use-cases/store-otp.use-case';
import { OtpUtil } from '../../../common/utils/otp.util';
import { OtpType } from '../../../common/enums/otp.enum';
import { LoginDto } from '@/presentation/auth/dto';
import { UserRepository } from '@/infrastructure';
import { UserStatus } from '@/common';


/**
 * Login Use Case
 * Handles user authentication with email/phone and password
 * Generates JWT tokens and manages user sessions
 */
@Injectable()
export class LoginUseCase {
    private readonly logger = new StructuredLogger(LoginUseCase.name);
    private readonly passwordUtils = new PasswordUtils();

    constructor(
        private userRepository: UserRepository,
        private readonly jwtGenerationService: JwtGenerationService,
        private readonly sessionService: SessionService,
        private readonly storeOtpUseCase: StoreOtpUseCase,
        private readonly otpUtil: OtpUtil,
    ) { }

    async execute(payload: LoginDto) {
        const identifier = payload.identifier;
        const isAdminLogin = Boolean(payload.admin_login);

        this.logger.info('Login attempt initiated', {
            identifier: identifier,
            login_type: payload.identifier.includes('@') ? 'email' : 'username',
            require_otp: payload.require_otp,
            device_info: RequestUtils.getDeviceInfo,
            admin_login: isAdminLogin,
        });

        const user = await this.userRepository.findByEmailOrUsername(identifier);

        if (!user) {
            this.logger.warn('Login failed - user not found', { identifier });
            throw new BadRequestException('Invalid email or password');
        }

        // Verify password
        const passwordMatch = await this.passwordUtils.comparePassword(
            payload.password,
            user.passwordHash || '',
        );

        if (!passwordMatch.isValid) {
            this.logger.warn('Login failed - invalid password', {
                user_id: user.id,
                identifier,
            });
            throw new BadRequestException('Invalid email or password');
        }

        const requiresPasswordChange =
            user.status === UserStatus.INVITED ||
            user.status === UserStatus.PASSWORD_SET;

        if (user.status !== UserStatus.ACTIVE && !requiresPasswordChange) {
            this.logger.warn('Login failed - account not active', {
                user_id: user.id,
                identifier,
                status: user.status,
            });

            if (user.status === UserStatus.PENDING_VERIFICATION) {
                throw new UnauthorizedException(
                    'Please verify your email before logging in',
                );
            } else {
                throw new UnauthorizedException('Account is inactive or suspended');
            }
        }

        let authenticatedUser = user;

        if (requiresPasswordChange && user.status === UserStatus.INVITED) {
            await this.userRepository.markPasswordSet(user.id)
        }

        if (isAdminLogin && !this.userHasAdminPrivileges(user)) {
            this.logger.warn('Login failed - insufficient admin privileges', {
                user_id: user.id,
                identifier,
                roles: user.roles,
                // legacy_role: user.role,
            });
            throw new UnauthorizedException(
                'Admin privileges required to access this portal',
            );
        }

        // OTP requirement branch
        if (payload.require_otp) {
            const loginOtp = this.otpUtil.generate6DigitOtp();
            const otpReference = this.otpUtil.generateOtpReference(
                identifier,
                'LOGIN',
            );

            await this.storeOtpUseCase.execute({
                reference: otpReference,
                otp: loginOtp,
                userId: user.id!,
                email: user.email,
                type: OtpType.LOGIN,
                expiryMinutes: 5,
            });

            this.logger.info('OTP required for login - OTP generated and stored', {
                user_id: user.id,
                identifier,
                otp_reference: otpReference,
            });

            return {
                user: user,
                otp_required: true,
                otp_reference: otpReference,
                // payload,
            };
        }

        // Generate JWT tokens
        const tokens = await this.jwtGenerationService.generateTokens({
            id: authenticatedUser.id!,
            email: authenticatedUser.email,
            username: authenticatedUser.username,
            fullName: authenticatedUser.fullName,
            roles: authenticatedUser.roles,
        });


        // Create user session
        const session = await this.sessionService.createSession({
            user_id: authenticatedUser.id!,
            device_info: RequestUtils.getDeviceInfo(),
            ip_address: RequestUtils.getClientIpFromHeaders(),
            refresh_token: tokens.refresh_token,
        });

        // Update last login time
        await this.userRepository.updateLastLogin(authenticatedUser.id)

        // Map access token jti to session for revocation/validation helpers
        try {
            if (tokens.access_jti) {
                await this.sessionService.mapTokenToSession(
                    session.session_id,
                    tokens.access_jti,
                    tokens.expires_in,
                );
            }
        } catch (e) {
            this.logger.warn('Failed to map access JTI to session', {
                session_id: session.session_id,
                error: e instanceof Error ? e.message : String(e),
            });
        }


        this.logger.info('Login successful - tokens and session created', {
            user_id: authenticatedUser.id,
            identifier,
            session_id: session.session_id,
            token_expires_in: tokens.expires_in,
            admin_login: isAdminLogin,
        });


        return {
            user: user,
            tokens: {
                access_token: tokens.access_token,
                refresh_token: tokens.refresh_token,
                expires_at: new Date(
                    Date.now() + tokens.expires_in * 1000,
                ).toISOString(),
                token_type: tokens.token_type,
            },
            session: {
                session_id: session.session_id,
                user_id: session.user_id,
                device_info: session.device_info,
                ip_address: session.ip_address,
                created_at: session.created_at,
                expires_at: session.expires_at,
                is_active: session.is_active,
            },
            otp_required: false,
            otp_reference: null,
            requires_password_change: requiresPasswordChange,
            // payload,
        };
    }


    private userHasAdminPrivileges(user: any): boolean {
        const elevatedRoles = [
            Role.SYSTEM_ADMIN,
            Role.ADMIN_PORTAL_ADMIN,
            Role.ADMIN_PORTAL_SUPPORT,
        ];
        const assignedRoles: Role[] = Array.isArray(user.roles) ? user.roles : [];

        if (assignedRoles.some(role => elevatedRoles.includes(role))) {
            return true;
        }

        // Legacy fallback: ensure classic ADMIN role can still access
        return user.role === UserRole.ADMIN;
    }
}
