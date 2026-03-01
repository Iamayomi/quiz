import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from "class-validator";
import { TaskType } from "@/common";

export class AdminUpdateTaskDto {
  @ApiProperty({ description: "Task ID" })
  @IsUUID()
  task_id: string;

  @ApiPropertyOptional({ description: "Task title" })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ enum: TaskType, description: "Task type" })
  @IsOptional()
  @IsEnum(TaskType)
  task_type?: TaskType;

  @ApiPropertyOptional({ description: "XP reward", example: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  xp_reward?: number;

  @ApiPropertyOptional({ description: "Is repeatable" })
  @IsOptional()
  @IsBoolean()
  is_repeatable?: boolean;

  @ApiPropertyOptional({ description: "Is active" })
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
