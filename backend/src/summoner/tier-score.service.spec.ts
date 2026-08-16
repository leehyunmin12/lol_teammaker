import { Tier, Division } from '../common/types';
import { TierScoreService } from './tier-score.service';
import { TIER_SCORE_CONSTANTS } from './tier-score.constants';

describe('TierScoreService', () => {
  const service = new TierScoreService();

  it('IRON IV 0LP는 기준점 0이다', () => {
    expect(service.tierToScore(Tier.IRON, Division.IV, 0)).toBe(0);
  });

  it('GOLD II 50LP는 1450이다 (스펙 예시)', () => {
    expect(service.tierToScore(Tier.GOLD, Division.II, 50)).toBe(1450);
  });

  it('같은 티어 내에서는 division이 높을수록(I에 가까울수록) 점수가 높다', () => {
    const div4 = service.tierToScore(Tier.SILVER, Division.IV, 0);
    const div3 = service.tierToScore(Tier.SILVER, Division.III, 0);
    const div2 = service.tierToScore(Tier.SILVER, Division.II, 0);
    const div1 = service.tierToScore(Tier.SILVER, Division.I, 0);

    expect(div1).toBeGreaterThan(div2);
    expect(div2).toBeGreaterThan(div3);
    expect(div3).toBeGreaterThan(div4);
  });

  it('같은 division 내에서는 상위 티어일수록 점수가 높다', () => {
    expect(service.tierToScore(Tier.PLATINUM, Division.IV, 0)).toBeGreaterThan(
      service.tierToScore(Tier.GOLD, Division.I, 0),
    );
  });

  it('DIAMOND I 100LP는 MASTER 0LP 근처로 자연스럽게 이어진다', () => {
    const diamondITop = service.tierToScore(Tier.DIAMOND, Division.I, 100);
    const masterZero = service.tierToScore(Tier.MASTER, null, 0);

    expect(diamondITop).toBeLessThanOrEqual(masterZero);
  });

  it('MASTER는 기준점 2800 + LP다', () => {
    expect(service.tierToScore(Tier.MASTER, null, 250)).toBe(3050);
  });

  it('GRANDMASTER와 CHALLENGER도 같은 기준점을 쓴다 (LP만 차이)', () => {
    expect(service.tierToScore(Tier.GRANDMASTER, null, 500)).toBe(3300);
    expect(service.tierToScore(Tier.CHALLENGER, null, 500)).toBe(3300);
  });

  it('MASTER 이상인데 division이 null이 아니어도 division은 무시된다', () => {
    expect(service.tierToScore(Tier.CHALLENGER, Division.I, 1000)).toBe(3800);
  });

  it('언랭 기본 점수(800)는 SILVER IV 0LP와 같은 값이다', () => {
    expect(TIER_SCORE_CONSTANTS.UNRANKED_SCORE).toBe(
      service.tierToScore(Tier.SILVER, Division.IV, 0),
    );
  });

  it('IRON~DIAMOND 구간에서 division이 null이면 에러를 던진다', () => {
    expect(() => service.tierToScore(Tier.GOLD, null, 0)).toThrow();
  });
});
