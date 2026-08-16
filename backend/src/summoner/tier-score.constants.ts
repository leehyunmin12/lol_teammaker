import { Tier, Division } from '../common/types';

// 밸런스 튜닝 시 이 파일 값만 바꾸면 되도록 tierToScore 로직과 분리해뒀다.
export const TIER_ORDER: Tier[] = [
  Tier.IRON,
  Tier.BRONZE,
  Tier.SILVER,
  Tier.GOLD,
  Tier.PLATINUM,
  Tier.EMERALD,
  Tier.DIAMOND,
];

// IV(최하위) → I(최상위) 순서. MASTER 이상은 division이 없어서 여기 포함하지 않는다.
export const DIVISION_ORDER: Division[] = [
  Division.IV,
  Division.III,
  Division.II,
  Division.I,
];

// MASTER/GRANDMASTER/CHALLENGER는 티어 자체의 가산점 없이 이 기준점에 LP만 더한다.
// (DIAMOND I가 3×400 + 3×100 = 2700점대에서 끝나는 것과 자연스럽게 이어지도록 설정)
export const APEX_TIERS: ReadonlySet<Tier> = new Set([
  Tier.MASTER,
  Tier.GRANDMASTER,
  Tier.CHALLENGER,
]);

export const TIER_SCORE_CONSTANTS = {
  POINTS_PER_TIER: 400,
  POINTS_PER_DIVISION: 100,
  APEX_TIER_BASE_SCORE: 2800,
  // 언랭 기본값 = SILVER IV 상당 (tierIndex 2 × 400)
  UNRANKED_SCORE: 800,
  UNRANKED_TIER: Tier.SILVER,
  UNRANKED_DIVISION: Division.IV,
};
