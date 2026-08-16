import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiOkResponse } from '@nestjs/swagger';
import { SummonerService } from './summoner.service';
import { GetSummonerQueryDto } from './dto/get-summoner-query.dto';
import { SummonerProfile } from '../common/types';

// 프론트가 입력 필드 blur 시 호출해서 티어 뱃지를 미리 보여주는 단건 조회용.
// 실제 5:5 배분에 쓰이는 일괄 조회는 balance 모듈이 SummonerService.getProfiles()를 직접 호출한다.
@Controller('summoner')
export class SummonerController {
  constructor(private readonly summonerService: SummonerService) {}

  @Get()
  @ApiOperation({ summary: 'Riot ID 단건 조회 (입력 검증/미리보기용)' })
  @ApiOkResponse({ description: '조회된 SummonerProfile' })
  getSummoner(@Query() query: GetSummonerQueryDto): Promise<SummonerProfile> {
    return this.summonerService.getProfile(query.riotId, query.lane);
  }
}
