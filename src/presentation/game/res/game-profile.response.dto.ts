import { ApiProperty } from "@nestjs/swagger";
import { BadgeResponseDto } from "./badge.response.dto";
import { ChallengeResponseDto } from "./challenge.response.dto";
import { TaskResponseDto } from "./task.response.dto";
import { UserStreakResponseDto } from "./user-streak.response.dto";
import { UserXpResponseDto } from "./user-xp.response.dto";

export class GameProfileResponseDto {
  @ApiProperty({ type: UserXpResponseDto })
  xp: UserXpResponseDto;

  @ApiProperty({ type: UserStreakResponseDto })
  streak: UserStreakResponseDto;

  @ApiProperty({ type: [BadgeResponseDto] })
  badges: BadgeResponseDto[];

  @ApiProperty({ type: [TaskResponseDto] })
  tasks: TaskResponseDto[];

  @ApiProperty({ type: [ChallengeResponseDto] })
  challenges: ChallengeResponseDto[];
}
