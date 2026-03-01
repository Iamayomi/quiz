import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";

// OTP use cases
import { StoreOtpUseCase } from "./use-cases/store-otp.use-case";
import { ValidateOtpReferenceUseCase } from "./use-cases";

@Module({
  imports: [InfrastructureModule],
  providers: [
    // OTP use cases
    StoreOtpUseCase,
    ValidateOtpReferenceUseCase,
  ],
  exports: [
    // OTP use cases
    StoreOtpUseCase,
    ValidateOtpReferenceUseCase,
  ],
})
export class OtpModule { }
