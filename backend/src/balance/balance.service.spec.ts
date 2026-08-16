import { Lane, SummonerProfile, Tier, Division } from '../common/types';
import { BalanceService } from './balance.service';
import { SummonerService } from '../summoner/summoner.service';
import { TeamBalancerService } from './team-balancer.service';
import { BalanceRequestDto } from './dto/balance-request.dto';
import { LaneMode } from './lane-mode.enum';
import { PartialSummonerFailureException } from './exceptions';

function makeProfile(index: number): SummonerProfile {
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
    score: 1000,
    isUnranked: false,
    lane: Lane.TOP,
  };
}

describe('BalanceService', () => {
  let service: BalanceService;
  let summonerService: { getProfiles: jest.Mock };
  let teamBalancerService: { balance: jest.Mock };

  beforeEach(() => {
    summonerService = { getProfiles: jest.fn() };
    teamBalancerService = { balance: jest.fn() };
    service = new BalanceService(
      summonerService as unknown as SummonerService,
      teamBalancerService as unknown as TeamBalancerService,
    );
  });

  function buildDto(): BalanceRequestDto {
    const dto = new BalanceRequestDto();
    dto.players = Array.from({ length: 10 }, (_, i) => ({
      riotId: `Player${i}#KR1`,
      lane: Lane.TOP,
    }));
    return dto;
  }

  it('전원 조회에 성공하면 TeamBalancerService.balance 결과를 그대로 반환한다', async () => {
    const profiles = Array.from({ length: 10 }, (_, i) => makeProfile(i));
    summonerService.getProfiles.mockResolvedValue({
      success: profiles,
      failed: [],
    });
    teamBalancerService.balance.mockReturnValue([
      'result-1',
      'result-2',
      'result-3',
    ]);

    const result = await service.createBalancedTeams(buildDto());

    expect(result).toEqual(['result-1', 'result-2', 'result-3']);
    expect(teamBalancerService.balance).toHaveBeenCalledWith(
      profiles,
      LaneMode.FLEXIBLE,
    );
  });

  it('laneMode를 지정하면 그대로 TeamBalancerService에 전달한다', async () => {
    const profiles = Array.from({ length: 10 }, (_, i) => makeProfile(i));
    summonerService.getProfiles.mockResolvedValue({
      success: profiles,
      failed: [],
    });
    teamBalancerService.balance.mockReturnValue([]);
    const dto = buildDto();
    dto.laneMode = LaneMode.STRICT;

    await service.createBalancedTeams(dto);

    expect(teamBalancerService.balance).toHaveBeenCalledWith(
      profiles,
      LaneMode.STRICT,
    );
  });

  it('일부라도 조회에 실패하면 PartialSummonerFailureException을 던지고 분배를 시도하지 않는다', async () => {
    summonerService.getProfiles.mockResolvedValue({
      success: Array.from({ length: 9 }, (_, i) => makeProfile(i)),
      failed: [{ riotId: 'Broken#KR1', reason: '소환사를 찾을 수 없습니다' }],
    });

    await expect(
      service.createBalancedTeams(buildDto()),
    ).rejects.toBeInstanceOf(PartialSummonerFailureException);
    expect(teamBalancerService.balance).not.toHaveBeenCalled();
  });
});
