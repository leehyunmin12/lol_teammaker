import { Module } from '@nestjs/common';
import { BalanceService } from './balance.service';
import { BalanceController } from './balance.controller';
import { TeamBalancerService } from './team-balancer.service';
import { SummonerModule } from '../summoner/summoner.module';

// SummonerProfile[] 10개를 받아 TeamResult로 분배한다. Riot API는 summoner 모듈을 통해서만 접근하고,
// 팀 분배 알고리즘 자체(TeamBalancerService)는 순수 함수로 분리되어 있다.
@Module({
  imports: [SummonerModule],
  controllers: [BalanceController],
  providers: [BalanceService, TeamBalancerService],
  exports: [BalanceService, TeamBalancerService],
})
export class BalanceModule {}
