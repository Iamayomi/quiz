import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from "class-validator";
import { TaskType } from "@/common";

export class AdminCreateTaskDto {
  @ApiProperty({ description: "Task title" })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ enum: TaskType, description: "Task type" })
  @IsEnum(TaskType)
  task_type: TaskType;

  @ApiProperty({ description: "XP reward", example: 50 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  xp_reward: number;

  @ApiPropertyOptional({ description: "Is repeatable" })
  @IsOptional()
  @IsBoolean()
  is_repeatable?: boolean;

  @ApiPropertyOptional({ description: "Is active" })
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
