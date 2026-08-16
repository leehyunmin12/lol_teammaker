import { IsEnum, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Lane } from '../../common/types';

export class BalancePlayerDto {
  @ApiProperty({ example: 'Hide on bush#KR1' })
  @IsString()
  @MinLength(1)
  riotId!: string;

  @ApiProperty({ enum: Lane })
  @IsEnum(Lane)
  lane!: Lane;
}
