import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import {
  CreateQuestionUseCase,
  GetQuestionsUseCase,
  GetQuestionUseCase,
  UpdateQuestionUseCase,
  DeleteQuestionUseCase,
} from "./use-cases";
import { QuestionsController } from "@/presentation/questions/controllers/questions.controller";

@Module({
  imports: [InfrastructureModule],
  controllers: [QuestionsController],
  providers: [
    CreateQuestionUseCase,
    GetQuestionsUseCase,
    GetQuestionUseCase,
    UpdateQuestionUseCase,
    DeleteQuestionUseCase,
  ],
  exports: [
    CreateQuestionUseCase,
    GetQuestionsUseCase,
    GetQuestionUseCase,
    UpdateQuestionUseCase,
    DeleteQuestionUseCase,
  ],
})
export class QuestionsModule { }
