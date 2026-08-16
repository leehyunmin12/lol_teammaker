import { Lane } from '../common/types';

// 밸런스 튜닝 시 이 파일만 바꾸면 되도록 알고리즘 로직과 분리해뒀다.
export const TOTAL_PLAYERS = 10;
export const PLAYERS_PER_TEAM = 5;
export const TOP_COMPOSITIONS_TO_RETURN = 3;

// 팀 배열을 반환하기 전 정렬 기준 순서.
export const LANE_ORDER: Lane[] = [
  Lane.TOP,
  Lane.JUNGLE,
  Lane.MID,
  Lane.ADC,
  Lane.SUPPORT,
];

// winRate_blue = 1 / (1 + 10^(-(blueScore - redScore) / WIN_RATE_LOGISTIC_DIVISOR))
export const WIN_RATE_LOGISTIC_DIVISOR = 800;
