import { popcount } from './bitmask.util';
import { TOTAL_PLAYERS, PLAYERS_PER_TEAM } from './balance.constants';

export interface IndexComposition {
  blueIndices: number[];
  redIndices: number[];
}

// 10명(인덱스 0~9)을 5:5로 나누는 모든 조합의 인덱스 쌍을 만든다.
// 0~1023을 순회하며 popcount가 5인 비트마스크만 채택하고, 블루/레드가 뒤집힌
// 동일 조합은 0번 인덱스가 항상 블루팀 쪽(비트가 켜진 쪽)인 것만 남겨서 제거한다.
// → 전체 C(10,5)=252개 중 절반인 126개만 반환된다.
// scoring/lane 필터링과 무관한 순수 조합론이라 TeamBalancerService와 분리해서 독립적으로 테스트한다.
export function generateTeamCompositions(): IndexComposition[] {
  const compositions: IndexComposition[] = [];
  const totalMasks = 1 << TOTAL_PLAYERS;

  for (let mask = 0; mask < totalMasks; mask += 1) {
    if (popcount(mask) !== PLAYERS_PER_TEAM) {
      continue;
    }
    if ((mask & 1) === 0) {
      continue;
    }

    const blueIndices: number[] = [];
    const redIndices: number[] = [];
    for (let i = 0; i < TOTAL_PLAYERS; i += 1) {
      if (mask & (1 << i)) {
        blueIndices.push(i);
      } else {
        redIndices.push(i);
      }
    }

    compositions.push({ blueIndices, redIndices });
  }

  return compositions;
}
