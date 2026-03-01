import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import { DataUsageModule } from "../data-usage/data-usage.module";
import { PasswordUtils } from "@/common";
import {
  DeleteUserUseCase,
  GetUserUseCase,
  GetUserAppearanceUseCase,
  GetUserLanguageUseCase,
  UploadAvatarUseCase,
  UpdateUserUseCase,
  GetUsersByRoleUseCase,
  AdminDeleteUserUseCase,
  AdminGetUsersUseCase,
  AdminGetUserUseCase,
  AdminUpdateUserUseCase,
  AdminGetDashboardStatsUseCase,
  AdminGetStudentDashboardUseCase,
  AdminSoftDeleteUserUseCase,
  SuperAdminUpdateUserUseCase,
  CreateSuperAdminUseCase,
} from "./use-cases";

@Module({
  imports: [InfrastructureModule, DataUsageModule],
  providers: [
    PasswordUtils,
    GetUserUseCase,
    GetUserAppearanceUseCase,
    GetUserLanguageUseCase,
    DeleteUserUseCase,
    UploadAvatarUseCase,
    UpdateUserUseCase,
    GetUsersByRoleUseCase,
    AdminGetUsersUseCase,
    AdminSoftDeleteUserUseCase,
    AdminDeleteUserUseCase,
    AdminGetUserUseCase,
    AdminUpdateUserUseCase,
    AdminGetDashboardStatsUseCase,
    AdminGetStudentDashboardUseCase,
    SuperAdminUpdateUserUseCase,
    CreateSuperAdminUseCase,
  ],
  exports: [
    GetUserUseCase,
    GetUserAppearanceUseCase,
    GetUserLanguageUseCase,
    DeleteUserUseCase,
    UploadAvatarUseCase,
    UpdateUserUseCase,
    GetUsersByRoleUseCase,
    AdminGetUsersUseCase,
    AdminSoftDeleteUserUseCase,
    AdminDeleteUserUseCase,
    AdminGetUserUseCase,
    AdminUpdateUserUseCase,
    AdminGetDashboardStatsUseCase,
    AdminGetStudentDashboardUseCase,
    SuperAdminUpdateUserUseCase,
    CreateSuperAdminUseCase,
  ],
})
export class UserModule { }
