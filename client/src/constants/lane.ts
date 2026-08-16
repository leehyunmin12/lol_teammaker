import type { Lane } from '@/types/api';

// 화면 3 결과 행 정렬 순서(TOP→JUNGLE→MID→ADC→SUPPORT)와
// 화면 1 라인 드롭다운 순서로 공용.
export const LANE_ORDER: Lane[] = ['TOP', 'JUNGLE', 'MID', 'ADC', 'SUPPORT'];

export const LANE_LABEL_KO: Record<Lane, string> = {
  TOP: '탑',
  JUNGLE: '정글',
  MID: '미드',
  ADC: '원딜',
  SUPPORT: '서포터',
};

// STRICT 라인 분포 경고 문구("서폿 0명")처럼 좁은 공간에 쓰는 축약형.
export const LANE_LABEL_SHORT_KO: Record<Lane, string> = {
  TOP: '탑',
  JUNGLE: '정글',
  MID: '미드',
  ADC: '원딜',
  SUPPORT: '서폿',
};
