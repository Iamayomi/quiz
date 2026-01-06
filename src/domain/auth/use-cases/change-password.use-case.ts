import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { StructuredLogger } from '../../../common/logging/structured-logger';
import { PasswordUtils } from '../../../common/utils';
import { UserStatus } from '../../../common/enums/user-status.enum';
import { UserRepository } from '@/infrastructure';
import { ChangePasswordDto } from '@/presentation/auth/dto';

/**
 * Change Password Use Case
 * Handles password change for authenticated users
 */
@Injectable()
export class ChangePasswordUseCase {
    private readonly logger = new StructuredLogger(ChangePasswordUseCase.name);

    constructor(
        private readonly userRepository: UserRepository,
        private readonly passwordUtils: PasswordUtils,
    ) { }

    async execute(
        payload: ChangePasswordDto,
    ): Promise<any> {

        this.logger.info('Processing change password payload', {
            userId: payload.user_id,
        });

        // Find user by ID
        const user = await this.userRepository.findById(payload.user_id);
        if (!user) {
            this.logger.warn('Change password attempted for non-existent user', {
                userId: payload.user_id,
            });
            throw new BadRequestException('User not found');
        }

        // Verify current password
        const currentPasswordCheck = await this.passwordUtils.comparePassword(
            payload.current_password,
            user.passwordHash!,
        );
        if (!currentPasswordCheck.isValid) {
            this.logger.warn('Invalid current password provided', {
                userId: user.id!,
            });
            throw new BadRequestException('Current password is incorrect');
        }

        // Check if new password is same as current
        const newPasswordCheck = await this.passwordUtils.comparePassword(
            payload.new_password,
            user.passwordHash!,
        );
        if (newPasswordCheck.isValid) {
            this.logger.warn('New password is same as current password', {
                userId: user.id!,
            });
            throw new BadRequestException('New password cannot be the same as current password');
        }

        // Validate new password strength
        if (!this.passwordUtils.isStrong(payload.new_password)) {
            this.logger.warn('Weak new password provided', {
                userId: user.id!,
            });
            throw new BadRequestException('Password does not meet security requirements');
        }

        // Hash new password
        const hashedNewPassword = await this.passwordUtils.hashPassword(
            payload.new_password,
        );

        // Update user password
        await this.userRepository.updatePassword(user.id!, hashedNewPassword.hash);

        if (
            user.status === UserStatus.INVITED ||
            user.status === UserStatus.PASSWORD_SET
        ) {
            await this.userRepository.activateUser(user.id!);
        }

        this.logger.info('Password changed successfully', {
            userId: user.id!,
        });

        return {
            password_changed_at: new Date(),
            payload,
        };
    }
}
