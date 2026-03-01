import {
  createInternalError,
  DepartmentType,
  PROFILE_IMGS_COLLECTIONS_LIST,
  PROFILE_IMGS_NAME_LIST,
  ResponseBuilder,
  Role,
  StructuredLogger,
  UserStatus,
} from "@/common";
import { User, UserRepository } from "@/infrastructure";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as bcrypt from "bcryptjs";

export interface CreateSuperAdminRequest {
  email: string;
  password: string;
  full_name: string;
}

@Injectable()
export class CreateSuperAdminUseCase {
  private readonly logger = new StructuredLogger(CreateSuperAdminUseCase.name);

  constructor(
    private readonly userRepository: UserRepository,
    private readonly configService: ConfigService
  ) {}

  async execute(request: CreateSuperAdminRequest): Promise<User> {
    try {
      this.logger.info(`📝 Creating super admin: ${request.email}`);

      // Check if super admin already exists
      const existing = await this.userRepository.findByRole(Role.SYSTEM_ADMIN);
      if (existing) {
        this.logger.info(
          `✅ Super admin already exists (email: ${request.email})`
        );
        return existing;
      }

      // Hash password
      const saltRounds =
        Number(this.configService.get("security.bcrypt.salt_rounds", 10)) || 10;

      const passwordHash = await bcrypt.hash(request.password, saltRounds);

      // Create super admin user
      const superAdmin = await this.userRepository.create({
        email: request.email,
        fullName: request.full_name,
        status: UserStatus.ACTIVE,
        isEmailVerified: true,
        passwordHash: passwordHash,
        roles: [Role.SYSTEM_ADMIN],
        department: DepartmentType.SCIENCE,
        avatarUrl:
          `https://api.dicebear.com/6.x/${PROFILE_IMGS_COLLECTIONS_LIST[Math.floor(Math.random() * PROFILE_IMGS_COLLECTIONS_LIST?.length)]}/svg?seed=${PROFILE_IMGS_NAME_LIST[Math.floor(Math.random() * PROFILE_IMGS_NAME_LIST?.length)]}` ||
          null,
      });

      this.logger.info(`✅ Super admin created successfully:`, {
        userId: superAdmin.id,
        email: superAdmin.email,
      });
      return superAdmin;
    } catch (error) {
      this.logger.error(
        `❌ Failed to create super admin:`,
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<User>(
        createInternalError("Failed to create super admin")
      );
    }
  }
}
