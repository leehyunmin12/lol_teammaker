import { IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Lane } from '../../common/types';

// GET /summoner?riotId=이름%23KR1&lane=TOP(선택) 쿼리 검증용.
// lane은 미리보기(블러 시 티어 뱃지) 호출에서는 의미가 없어서 optional로 둔다.
export class GetSummonerQueryDto {
  @ApiProperty({
    example: 'Hide on bush#KR1',
    description: '"게임이름#태그라인" 형식의 Riot ID',
  })
  @IsString()
  @MinLength(1)
  riotId!: string; // class-validator/transformer가 런타임에 채워주므로 definite assignment assertion 사용

  @ApiPropertyOptional({ enum: Lane })
  @IsOptional()
  @IsEnum(Lane)
  lane?: Lane;
}
