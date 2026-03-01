import { Module } from "@nestjs/common";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";

import {
  AdminCreateForumCategoryUseCase,
  AdminDeleteForumCategoryUseCase,
  AdminUpdateForumCategoryUseCase,
  GetForumCategoriesUseCase,
  GetForumCategoryUseCase,
} from "../forum-categories";

@Module({
  imports: [InfrastructureModule],
  providers: [
    AdminCreateForumCategoryUseCase,
    AdminUpdateForumCategoryUseCase,
    AdminDeleteForumCategoryUseCase,
    GetForumCategoriesUseCase,
    GetForumCategoryUseCase,
  ],
  exports: [
    AdminCreateForumCategoryUseCase,
    AdminUpdateForumCategoryUseCase,
    AdminDeleteForumCategoryUseCase,
    GetForumCategoriesUseCase,
    GetForumCategoryUseCase,
  ],
})
export class ForumCategoriesModule {}
