import { Injectable } from '@nestjs/common';
import { Lane, SummonerProfile, TeamResult } from '../common/types';
import { LaneMode } from './lane-mode.enum';
import { generateTeamCompositions } from './combination-generator';
import { NoValidCompositionException } from './exceptions';
import {
  LANE_ORDER,
  WIN_RATE_LOGISTIC_DIVISOR,
  TOP_COMPOSITIONS_TO_RETURN,
  TOTAL_PLAYERS,
} from './balance.constants';

interface ScoredComposition {
  blue: SummonerProfile[];
  red: SummonerProfile[];
  blueScore: number;
  redScore: number;
  scoreDiff: number;
}

// 입력(SummonerProfile 10명 + laneMode)만으로 결과가 결정되는 순수 함수. API 호출/DB 접근이 없어서
// 테스트가 쉽고, 컨트롤러 계층(balance.service.ts)이 이 서비스를 오케스트레이션한다.
@Injectable()
export class TeamBalancerService {
  balance(
    profiles: SummonerProfile[],
    laneMode: LaneMode = LaneMode.FLEXIBLE,
  ): TeamResult[] {
    if (profiles.length !== TOTAL_PLAYERS) {
      throw new Error(
        `정확히 ${TOTAL_PLAYERS}명이 필요합니다 (받은 인원: ${profiles.length})`,
      );
    }

    const compositions = generateTeamCompositions()
      .map(({ blueIndices, redIndices }) =>
        this.score(profiles, blueIndices, redIndices),
      )
      .filter(
        (composition) =>
          laneMode !== LaneMode.STRICT || this.hasFullLaneSet(composition),
      );

    if (compositions.length === 0) {
      throw new NoValidCompositionException(this.countByLane(profiles));
    }

    compositions.sort((a, b) => a.scoreDiff - b.scoreDiff);

    return compositions
      .slice(0, TOP_COMPOSITIONS_TO_RETURN)
      .map((composition) => this.toTeamResult(composition));
  }

  private score(
    profiles: SummonerProfile[],
    blueIndices: number[],
    redIndices: number[],
  ): ScoredComposition {
    const blue = blueIndices.map((i) => profiles[i]);
    const red = redIndices.map((i) => profiles[i]);
    const blueScore = this.sumScore(blue);
    const redScore = this.sumScore(red);

    return {
      blue,
      red,
      blueScore,
      redScore,
      scoreDiff: Math.abs(blueScore - redScore),
    };
  }

  private sumScore(team: SummonerProfile[]): number {
    return team.reduce((sum, player) => sum + player.score, 0);
  }

  private hasFullLaneSet(composition: ScoredComposition): boolean {
    return (
      this.isExactLaneSet(composition.blue) &&
      this.isExactLaneSet(composition.red)
    );
  }

  private isExactLaneSet(team: SummonerProfile[]): boolean {
    const lanes = new Set(team.map((player) => player.lane));
    return (
      lanes.size === LANE_ORDER.length &&
      LANE_ORDER.every((lane) => lanes.has(lane))
    );
  }

  private countByLane(profiles: SummonerProfile[]): Record<Lane, number> {
    const counts = Object.fromEntries(
      LANE_ORDER.map((lane) => [lane, 0]),
    ) as Record<Lane, number>;
    for (const profile of profiles) {
      if (profile.lane) {
        counts[profile.lane] += 1;
      }
    }
    return counts;
  }

  private toTeamResult(composition: ScoredComposition): TeamResult {
    const { blue, red, blueScore, redScore, scoreDiff } = composition;
    return {
      blue: this.sortTeam(blue),
      red: this.sortTeam(red),
      blueScore,
      redScore,
      scoreDiff,
      winRate: this.calculateWinRate(blueScore, redScore),
    };
  }

  // 라인 순서로 1차 정렬하고, 같은 라인이 겹치는 경우(FLEXIBLE 모드)는 점수 내림차순으로 2차 정렬한다.
  // STRICT 모드는 라인이 겹칠 일이 없어서 사실상 라인 순서 정렬만 적용된다.
  private sortTeam(team: SummonerProfile[]): SummonerProfile[] {
    return [...team].sort((a, b) => {
      const laneDiff = this.laneIndex(a.lane) - this.laneIndex(b.lane);
      return laneDiff !== 0 ? laneDiff : b.score - a.score;
    });
  }

  private laneIndex(lane?: Lane): number {
    if (!lane) {
      return LANE_ORDER.length;
    }
    const index = LANE_ORDER.indexOf(lane);
    return index === -1 ? LANE_ORDER.length : index;
  }

  // 점수 차이를 로지스틱 함수로 승률로 변환한다. tenths(0.1 단위 정수)로 계산해서
  // 두 값을 각각 반올림한 뒤 더해도 항상 정확히 100이 되도록 보장한다.
  private calculateWinRate(
    blueScore: number,
    redScore: number,
  ): { blue: number; red: number } {
    const blueWinProbability =
      1 / (1 + 10 ** (-(blueScore - redScore) / WIN_RATE_LOGISTIC_DIVISOR));
    const blueTenths = Math.round(blueWinProbability * 1000);
    const redTenths = 1000 - blueTenths;

    return { blue: blueTenths / 10, red: redTenths / 10 };
  }
}
