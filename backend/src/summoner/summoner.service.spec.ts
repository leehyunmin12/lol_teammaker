import { Lane, Tier, Division } from '../common/types';
import { SummonerService } from './summoner.service';
import { RiotApiService } from '../riot/riot-api.service';
import { TierScoreService } from './tier-score.service';
import { InvalidRiotIdException } from '../riot/exceptions';

describe('SummonerService', () => {
  let service: SummonerService;
  let riotApiService: {
    getAccountByRiotId: jest.Mock;
    getSummonerByPuuid: jest.Mock;
    getSoloRankEntry: jest.Mock;
  };

  beforeEach(() => {
    riotApiService = {
      getAccountByRiotId: jest.fn(),
      getSummonerByPuuid: jest.fn(),
      getSoloRankEntry: jest.fn(),
    };
    service = new SummonerService(
      riotApiService as unknown as RiotApiService,
      new TierScoreService(),
    );
  });

  describe('getProfile', () => {
    it('랭크 정보가 있으면 SummonerProfile로 조립한다', async () => {
      riotApiService.getAccountByRiotId.mockResolvedValue({
        puuid: 'p1',
        gameName: 'Faker',
        tagLine: 'KR1',
      });
      riotApiService.getSummonerByPuuid.mockResolvedValue({
        puuid: 'p1',
        profileIconId: 4,
        summonerLevel: 300,
      });
      riotApiService.getSoloRankEntry.mockResolvedValue({
        queueType: 'RANKED_SOLO_5x5',
        tier: 'GOLD',
        rank: 'II',
        leaguePoints: 50,
        wins: 10,
        losses: 5,
      });

      const profile = await service.getProfile('Faker#KR1', Lane.MID);

      expect(profile).toEqual({
        puuid: 'p1',
        gameName: 'Faker',
        tagLine: 'KR1',
        profileIconId: 4,
        tier: Tier.GOLD,
        division: Division.II,
        lp: 50,
        wins: 10,
        losses: 5,
        score: 1450,
        isUnranked: false,
        lane: Lane.MID,
      });
    });

    it('언랭이면 예외 대신 기본 점수를 채운 프로필을 반환한다', async () => {
      riotApiService.getAccountByRiotId.mockResolvedValue({
        puuid: 'p2',
        gameName: 'Newbie',
        tagLine: 'KR1',
      });
      riotApiService.getSummonerByPuuid.mockResolvedValue({
        puuid: 'p2',
        profileIconId: 1,
        summonerLevel: 30,
      });
      riotApiService.getSoloRankEntry.mockResolvedValue(null);

      const profile = await service.getProfile('Newbie#KR1', Lane.TOP);

      expect(profile.isUnranked).toBe(true);
      expect(profile.tier).toBe(Tier.SILVER);
      expect(profile.division).toBe(Division.IV);
      expect(profile.score).toBe(800);
    });

    it('MASTER 이상이면 Riot API가 내려주는 rank 값을 무시하고 division을 null로 둔다', async () => {
      riotApiService.getAccountByRiotId.mockResolvedValue({
        puuid: 'p3',
        gameName: 'Apex',
        tagLine: 'KR1',
      });
      riotApiService.getSummonerByPuuid.mockResolvedValue({
        puuid: 'p3',
        profileIconId: 2,
        summonerLevel: 400,
      });
      riotApiService.getSoloRankEntry.mockResolvedValue({
        queueType: 'RANKED_SOLO_5x5',
        tier: 'CHALLENGER',
        rank: 'I',
        leaguePoints: 800,
        wins: 200,
        losses: 150,
      });

      const profile = await service.getProfile('Apex#KR1', Lane.JUNGLE);

      expect(profile.division).toBeNull();
      expect(profile.score).toBe(3600);
    });

    it('lane 없이 호출해도 동작한다 (미리보기 용도)', async () => {
      riotApiService.getAccountByRiotId.mockResolvedValue({
        puuid: 'p4',
        gameName: 'Faker',
        tagLine: 'KR1',
      });
      riotApiService.getSummonerByPuuid.mockResolvedValue({
        puuid: 'p4',
        profileIconId: 4,
        summonerLevel: 300,
      });
      riotApiService.getSoloRankEntry.mockResolvedValue(null);

      const profile = await service.getProfile('Faker#KR1');

      expect(profile.lane).toBeUndefined();
    });

    it('잘못된 Riot ID 형식이면 Riot API를 호출하지 않고 바로 예외를 던진다', async () => {
      await expect(
        service.getProfile('NoHashHere', Lane.TOP),
      ).rejects.toBeInstanceOf(InvalidRiotIdException);
      expect(riotApiService.getAccountByRiotId).not.toHaveBeenCalled();
    });
  });

  describe('getProfiles', () => {
    it('일부만 실패해도 나머지는 성공으로 반환한다', async () => {
      riotApiService.getAccountByRiotId.mockImplementation(
        (gameName: string) => {
          if (gameName === 'Broken') {
            return Promise.reject(new Error('소환사를 찾을 수 없습니다'));
          }
          return Promise.resolve({
            puuid: `puuid-${gameName}`,
            gameName,
            tagLine: 'KR1',
          });
        },
      );
      riotApiService.getSummonerByPuuid.mockResolvedValue({
        profileIconId: 1,
        summonerLevel: 100,
      });
      riotApiService.getSoloRankEntry.mockResolvedValue(null);

      const result = await service.getProfiles([
        { riotId: 'Faker#KR1', lane: Lane.MID },
        { riotId: 'Broken#KR1', lane: Lane.TOP },
        { riotId: 'Chovy#KR1', lane: Lane.MID },
      ]);

      expect(result.success).toHaveLength(2);
      expect(result.failed).toEqual([
        { riotId: 'Broken#KR1', reason: '소환사를 찾을 수 없습니다' },
      ]);
    });

    it('형식이 잘못된 Riot ID도 failed 목록에 들어간다', async () => {
      const result = await service.getProfiles([
        { riotId: 'NoHash', lane: Lane.TOP },
      ]);

      expect(result.success).toHaveLength(0);
      expect(result.failed).toHaveLength(1);
      expect(result.failed[0].riotId).toBe('NoHash');
    });
  });
});
