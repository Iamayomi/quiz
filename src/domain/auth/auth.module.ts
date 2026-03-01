import { Module } from "@nestjs/common";
// Auth use cases

// Auth policies
import {
  VerifyOtpUseCase,
  RegisterUseCase,
  ForgotPasswordUseCase,
  ResendVerificationUseCase,
  ResetPasswordUseCase,
  ChangePasswordUseCase,
  InviteAdminUseCase,
  RevokeSessionUseCase,
  LoginUseCase,
  LogoutUseCase,
  RefreshTokenUseCase,
  ValidateTokenUseCase,
  GoogleSigninUseCase,
  FirebaseAdminUseCase,
  AppleSigninUseCase,
} from "./use-cases";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import { OtpModule } from "../otp/otp.module";
import { OtpUtil, PasswordUtils } from "@/common";

// Import dependencies

@Module({
  imports: [InfrastructureModule, OtpModule],
  providers: [
    // Common utilities
    PasswordUtils,
    OtpUtil,

    // Auth policies
    // UniquenessPolicy,

    // Auth use cases
    RegisterUseCase,
    VerifyOtpUseCase,
    LoginUseCase,
    LogoutUseCase,
    ForgotPasswordUseCase,
    ResendVerificationUseCase,
    ResetPasswordUseCase,
    ChangePasswordUseCase,
    InviteAdminUseCase,
    RevokeSessionUseCase,
    RefreshTokenUseCase,
    ValidateTokenUseCase,
    GoogleSigninUseCase,
    AppleSigninUseCase,
    FirebaseAdminUseCase,
  ],
  exports: [
    // Auth policies
    // UniquenessPolicy,

    // Auth use cases
    RegisterUseCase,
    VerifyOtpUseCase,
    LoginUseCase,
    LogoutUseCase,
    ForgotPasswordUseCase,
    ResendVerificationUseCase,
    ResetPasswordUseCase,
    ChangePasswordUseCase,
    InviteAdminUseCase,
    RevokeSessionUseCase,
    RefreshTokenUseCase,
    ValidateTokenUseCase,
    GoogleSigninUseCase,
    AppleSigninUseCase,
    FirebaseAdminUseCase,
  ],
})
export class AuthModule { }
