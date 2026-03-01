import { Injectable } from "@nestjs/common";
import { UserRepository } from "@/infrastructure";
import { PasswordUtils } from "@/common/utils/password.utils";
import { AdminUpdateUserDto } from "@/presentation/admin/dto";
import { AdminUpdateUserResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
  StructuredLogger,
  resolveLanguageOptions,
} from "@/common";

/**
 * Admin Update User Use Case
 * Soft deletes a user account
 */

@Injectable()
export class AdminUpdateUserUseCase {
  private readonly logger = new StructuredLogger(AdminUpdateUserUseCase.name);

  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordUtils: PasswordUtils
  ) {}

  async execute(dto: AdminUpdateUserDto): Promise<AdminUpdateUserResponse> {
    try {
      const { user_id, password, language, ...payload } = dto;

      this.logger.info(`Admin attempting to update user: ${user_id}`);

      // 1. Validate user existence
      const existingUser = await this.userRepository.findById(user_id);

      // if(!existingUser.passwordHash){
      //     this.logger.warn(`User does not use password: ${user_id}`);
      //     throw new NotFoundException('User does not use password');
      // }

      if (!existingUser) {
        this.logger.warn(`User not found: ${user_id}`);
        return ResponseBuilder.error<AdminUpdateUserResponse>(
          createNotFoundError("User", "User not found")
        );
      }

      // 2. Prepare update payload safely
      const dataToUpdate: Record<string, any> = {
        ...payload,
        ...(language !== undefined
          ? { language: resolveLanguageOptions(language) }
          : {}),
      };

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
        return ResponseBuilder.error<AdminUpdateUserResponse>(
          createBadRequestError("No valid fields provided for update")
        );
      }

      // 5. Update user
      const updatedUser = await this.userRepository.adminUpdateUser(
        user_id,
        dataToUpdate
      );
      this.logger.info(`User updated successfully:`, { payload });
      return ResponseBuilder.success<AdminUpdateUserResponse>(
        {
          user: updatedUser,
        },
        "User updated successfully",
        200
      ) as any;
      // return {
      //   user: updatedUser,
      // };
    } catch (error) {
      this.logger.error(
        `Error occurred while updating user: `,
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<AdminUpdateUserResponse>(
        createInternalError("Failed to update user")
      );
    }
  }
}
