import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsOptional,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BalancePlayerDto } from './balance-player.dto';
import { ValidateUniqueRiotIds } from './unique-riot-ids.validator';
import { LaneMode } from '../lane-mode.enum';
import { TOTAL_PLAYERS } from '../balance.constants';

export class BalanceRequestDto {
  @ApiProperty({
    type: [BalancePlayerDto],
    minItems: TOTAL_PLAYERS,
    maxItems: TOTAL_PLAYERS,
  })
  @IsArray()
  @ArrayMinSize(TOTAL_PLAYERS)
  @ArrayMaxSize(TOTAL_PLAYERS)
  @ValidateUniqueRiotIds()
  @ValidateNested({ each: true })
  @Type(() => BalancePlayerDto)
  players!: BalancePlayerDto[];

  @ApiPropertyOptional({ enum: LaneMode, default: LaneMode.FLEXIBLE })
  @IsOptional()
  @IsEnum(LaneMode)
  laneMode?: LaneMode;
}
