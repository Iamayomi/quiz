import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { UserRepository } from "@/infrastructure";
import { PasswordUtils } from "@/common/utils/password.utils";
import { SuperAdminUpdateUserDto } from "@/presentation/admin/dto";
import { SuperAdminUpdateUserResponse } from "../interfaces";
import { StructuredLogger } from "@/common";

/**
 * Super Admin Update User Use Case
 * Use case for updating a user by super admin
 */
@Injectable()
export class SuperAdminUpdateUserUseCase {
  private readonly logger = new StructuredLogger(
    SuperAdminUpdateUserUseCase.name
  );

  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordUtils: PasswordUtils
  ) { }

  async execute(
    dto: SuperAdminUpdateUserDto
  ): Promise<SuperAdminUpdateUserResponse> {
    const { user_id, password, ...payload } = dto;

    this.logger.info(`Super admin attempting to update user: ${user_id}`);

    // 1. Validate user existence
    const existingUser = await this.userRepository.findById(user_id);

    // if(!existingUser.passwordHash){
    //     this.logger.warn(`User does not use password: ${user_id}`);
    //     throw new NotFoundException('User does not use password');
    // }

    if (!existingUser) {
      this.logger.warn(`User not found: ${user_id}`);
      throw new NotFoundException("User not found");
    }

    // 2. Prepare update payload safely
    const dataToUpdate: Record<string, any> = { ...payload };

    // 3. Hash password if provided
    if (password) {
      dataToUpdate.password_hash = await this.passwordUtils.hash(password);
      this.logger.info(`Password updated for user:`, { payload });
    }

    // 4. Prevent empty update
    if (Object.keys(dataToUpdate).length === 0) {
      this.logger.warn(
        `No valid fields provided for update for user: ${user_id}`
      );
      throw new BadRequestException("No valid fields provided for update");
    }

    // 5. Update user
    const updatedUser = await this.userRepository.adminUpdateUser(
      user_id,
      dataToUpdate
    );
    this.logger.info(`Super admin updated user successfully:`, { payload });

    return {
      user: updatedUser,
    };
  }
}
