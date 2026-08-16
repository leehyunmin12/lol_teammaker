import { Lane, Tier, Division, SummonerProfile } from '../common/types';
import { TeamBalancerService } from './team-balancer.service';
import { LaneMode } from './lane-mode.enum';
import { NoValidCompositionException } from './exceptions';

function makeProfile(
  index: number,
  score: number,
  lane: Lane,
): SummonerProfile {
  return {
    puuid: `puuid-${index}`,
    gameName: `Player${index}`,
    tagLine: 'KR1',
    profileIconId: 1,
    tier: Tier.GOLD,
    division: Division.II,
    lp: 0,
    wins: 0,
    losses: 0,
    score,
    isUnranked: false,
    lane,
  };
}

// STRICT 테스트용: 라인당 정확히 2명씩(TOP,TOP,JUNGLE,JUNGLE,...) 서로 다른 점수로 구성.
function makeStrictEligibleProfiles(): SummonerProfile[] {
  const lanes = [
    Lane.TOP,
    Lane.TOP,
    Lane.JUNGLE,
    Lane.JUNGLE,
    Lane.MID,
    Lane.MID,
    Lane.ADC,
    Lane.ADC,
    Lane.SUPPORT,
    Lane.SUPPORT,
  ];
  return lanes.map((lane, i) => makeProfile(i, 1000 + i * 37, lane));
}

describe('TeamBalancerService', () => {
  const service = new TeamBalancerService();

  it('전원 동일 점수면 상위 결과의 scoreDiff가 0이다', () => {
    const profiles = Array.from({ length: 10 }, (_, i) =>
      makeProfile(i, 1000, Lane.TOP),
    );

    const results = service.balance(profiles, LaneMode.FLEXIBLE);

    expect(results[0].scoreDiff).toBe(0);
  });

  it('점수 차가 극단적이어도(챌린저 1명 + 아이언 9명) 예외 없이 동작한다', () => {
    const profiles = [
      makeProfile(0, 4000, Lane.TOP),
      ...Array.from({ length: 9 }, (_, i) => makeProfile(i + 1, 0, Lane.TOP)),
    ];

    const results = service.balance(profiles, LaneMode.FLEXIBLE);

    expect(results).toHaveLength(3);
  });

  it('반환된 상위 3개는 scoreDiff 오름차순이다', () => {
    const profiles = Array.from({ length: 10 }, (_, i) =>
      makeProfile(i, i * 137, Lane.TOP),
    );

    const results = service.balance(profiles, LaneMode.FLEXIBLE);

    expect(results).toHaveLength(3);
    expect(results[0].scoreDiff).toBeLessThanOrEqual(results[1].scoreDiff);
    expect(results[1].scoreDiff).toBeLessThanOrEqual(results[2].scoreDiff);
  });

  it('winRate 두 값의 합은 항상 100이다', () => {
    const profiles = Array.from({ length: 10 }, (_, i) =>
      makeProfile(i, i * 211, Lane.TOP),
    );

    const results = service.balance(profiles, LaneMode.FLEXIBLE);

    for (const result of results) {
      expect(result.winRate.blue + result.winRate.red).toBeCloseTo(100, 5);
    }
  });

  it('점수가 같으면 winRate가 정확히 50:50이다', () => {
    const profiles = Array.from({ length: 10 }, (_, i) =>
      makeProfile(i, 1000, Lane.TOP),
    );

    const results = service.balance(profiles, LaneMode.FLEXIBLE);

    expect(results[0].winRate).toEqual({ blue: 50, red: 50 });
  });

  describe('STRICT 모드', () => {
    it('라인 2명씩 정상 케이스면 양 팀 모두 5라인이 겹치지 않는다', () => {
      const profiles = makeStrictEligibleProfiles();

      const results = service.balance(profiles, LaneMode.STRICT);

      for (const result of results) {
        expect(new Set(result.blue.map((p) => p.lane)).size).toBe(5);
        expect(new Set(result.red.map((p) => p.lane)).size).toBe(5);
      }
    });

    it('미드 4명/서폿 0명이면 NoValidCompositionException을 던진다', () => {
      const lanes = [
        Lane.TOP,
        Lane.TOP,
        Lane.JUNGLE,
        Lane.JUNGLE,
        Lane.MID,
        Lane.MID,
        Lane.MID,
        Lane.MID,
        Lane.ADC,
        Lane.ADC,
      ];
      const profiles = lanes.map((lane, i) => makeProfile(i, 1000, lane));

      expect(() => service.balance(profiles, LaneMode.STRICT)).toThrow(
        NoValidCompositionException,
      );
    });

    it('예외 메시지에 부족/초과 라인 정보를 포함한다', () => {
      const lanes = [
        Lane.TOP,
        Lane.TOP,
        Lane.JUNGLE,
        Lane.JUNGLE,
        Lane.MID,
        Lane.MID,
        Lane.MID,
        Lane.MID,
        Lane.ADC,
        Lane.ADC,
      ];
      const profiles = lanes.map((lane, i) => makeProfile(i, 1000, lane));

      expect(() => service.balance(profiles, LaneMode.STRICT)).toThrow(
        /MID.*초과|SUPPORT.*부족/,
      );
    });
  });
});
