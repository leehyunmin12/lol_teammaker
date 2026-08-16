import { Injectable } from '@nestjs/common';
import { SummonerService } from '../summoner/summoner.service';
import { TeamBalancerService } from './team-balancer.service';
import { BalanceRequestDto } from './dto/balance-request.dto';
import { LaneMode } from './lane-mode.enum';
import { TeamResult } from '../common/types';
import { PartialSummonerFailureException } from './exceptions';

// 요청 → summoner 모듈 일괄 조회 → TeamBalancerService(순수 알고리즘) 순으로 엮는 오케스트레이션 계층.
// API 호출이 섞여 있어서 TeamBalancerService와 분리했다 — 알고리즘 자체는 순수 함수로 유지하기 위함.
@Injectable()
export class BalanceService {
  constructor(
    private readonly summonerService: SummonerService,
    private readonly teamBalancerService: TeamBalancerService,
  ) {}

  async createBalancedTeams(dto: BalanceRequestDto): Promise<TeamResult[]> {
    const { success, failed } = await this.summonerService.getProfiles(
      dto.players.map((player) => ({
        riotId: player.riotId,
        lane: player.lane,
      })),
    );

    if (failed.length > 0) {
      throw new PartialSummonerFailureException(failed);
    }

    return this.teamBalancerService.balance(
      success,
      dto.laneMode ?? LaneMode.FLEXIBLE,
    );
  }
}
