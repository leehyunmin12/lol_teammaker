import { Module } from '@nestjs/common';
import { SummonerService } from './summoner.service';
import { SummonerController } from './summoner.controller';
import { TierScoreService } from './tier-score.service';
import { RiotModule } from '../riot/riot.module';
import { CommonModule } from '../common/common.module';

// Riot ID → SummonerProfile 가공 담당. RiotApiService(원본 조회)와 CacheService(간접적으로, riot 모듈 내부에서 사용)에 의존한다.
@Module({
  imports: [RiotModule, CommonModule],
  controllers: [SummonerController],
  providers: [SummonerService, TierScoreService],
  exports: [SummonerService],
})
export class SummonerModule {}
