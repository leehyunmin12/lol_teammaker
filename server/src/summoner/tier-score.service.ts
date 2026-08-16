import { Injectable } from '@nestjs/common';
import { Tier, Division } from '../common/types';
import {
  TIER_ORDER,
  DIVISION_ORDER,
  APEX_TIERS,
  TIER_SCORE_CONSTANTS,
} from './tier-score.constants';

// tier/division/lp 세 값을 팀 밸런싱에 바로 쓸 수 있는 단일 점수로 환산한다.
// 언랭 처리는 여기서 하지 않는다 — "언랭"은 티어 정보가 아예 없는 상태라 이 함수의 책임 밖이고,
// summoner.service.ts에서 TIER_SCORE_CONSTANTS.UNRANKED_SCORE를 직접 쓴다.
@Injectable()
export class TierScoreService {
  tierToScore(tier: Tier, division: Division | null, lp: number): number {
    if (APEX_TIERS.has(tier)) {
      return TIER_SCORE_CONSTANTS.APEX_TIER_BASE_SCORE + lp;
    }

    const tierIndex = TIER_ORDER.indexOf(tier);
    if (tierIndex === -1) {
      throw new Error(`알 수 없는 티어입니다: ${String(tier)}`);
    }
    if (division === null) {
      throw new Error(`${tier}는 division 정보가 필요합니다`);
    }
    const divisionIndex = DIVISION_ORDER.indexOf(division);

    return (
      tierIndex * TIER_SCORE_CONSTANTS.POINTS_PER_TIER +
      divisionIndex * TIER_SCORE_CONSTANTS.POINTS_PER_DIVISION +
      lp
    );
  }
}
