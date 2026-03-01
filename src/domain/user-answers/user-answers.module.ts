import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import {
  DeleteUserAnswerUseCase,
  GetUserAnswerUseCase,
  GetUserAnswersUseCase,
  SubmitUserAnswerUseCase,
  UpdateUserAnswerUseCase,
} from "./use-cases";

@Module({
  imports: [InfrastructureModule],
  providers: [
    SubmitUserAnswerUseCase,
    GetUserAnswerUseCase,
    GetUserAnswersUseCase,
    UpdateUserAnswerUseCase,
    DeleteUserAnswerUseCase,
  ],
  exports: [
    SubmitUserAnswerUseCase,
    GetUserAnswerUseCase,
    GetUserAnswersUseCase,
    UpdateUserAnswerUseCase,
    DeleteUserAnswerUseCase,
  ],
})
export class UserAnswersModule {}
