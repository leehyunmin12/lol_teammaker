import { generateTeamCompositions } from './combination-generator';

describe('generateTeamCompositions', () => {
  it('정확히 126개의 조합을 만든다 (C(10,5)/2)', () => {
    expect(generateTeamCompositions()).toHaveLength(126);
  });

  it('모든 조합이 블루 5명 + 레드 5명이다', () => {
    for (const { blueIndices, redIndices } of generateTeamCompositions()) {
      expect(blueIndices).toHaveLength(5);
      expect(redIndices).toHaveLength(5);
    }
  });

  it('0번 인덱스는 항상 블루팀에 속한다 (뒤집힌 중복 제거)', () => {
    for (const { blueIndices } of generateTeamCompositions()) {
      expect(blueIndices).toContain(0);
    }
  });

  it('같은 조합이 블루/레드가 뒤집힌 형태로 중복 반환되지 않는다', () => {
    const seen = new Set<string>();
    for (const { blueIndices } of generateTeamCompositions()) {
      const key = [...blueIndices].sort((a, b) => a - b).join(',');
      expect(seen.has(key)).toBe(false);
      seen.add(key);
    }
    expect(seen.size).toBe(126);
  });

  it('각 조합의 블루/레드 인덱스는 0~9를 정확히 한 번씩 나눠 갖는다', () => {
    for (const { blueIndices, redIndices } of generateTeamCompositions()) {
      const all = [...blueIndices, ...redIndices].sort((a, b) => a - b);
      expect(all).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    }
  });
});
