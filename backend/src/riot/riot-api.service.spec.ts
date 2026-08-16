import { RiotApiService } from './riot-api.service';
import { RiotHttpService } from './riot-http.service';
import { CacheService } from '../common/cache/cache.service';
import {
  InvalidRiotIdException,
  RiotApiKeyException,
  SummonerNotFoundException,
  RateLimitException,
  RiotApiUnavailableException,
} from './exceptions';

function axiosError(status: number): unknown {
  return {
    isAxiosError: true,
    response: { status },
    message: `Request failed with status code ${status}`,
  };
}

describe('RiotApiService', () => {
  let service: RiotApiService;
  let riotHttpService: { getContinental: jest.Mock; getPlatform: jest.Mock };
  let cacheService: { get: jest.Mock; set: jest.Mock };

  beforeEach(() => {
    riotHttpService = { getContinental: jest.fn(), getPlatform: jest.fn() };
    cacheService = {
      get: jest.fn().mockResolvedValue(undefined),
      set: jest.fn().mockResolvedValue(undefined),
    };
    service = new RiotApiService(
      riotHttpService as unknown as RiotHttpService,
      cacheService as unknown as CacheService,
    );
  });

  describe('getAccountByRiotId', () => {
    it('정상 조회 시 계정 정보를 반환하고 캐싱한다', async () => {
      riotHttpService.getContinental.mockResolvedValue({
        puuid: 'p1',
        gameName: 'Faker',
        tagLine: 'KR1',
      });

      const result = await service.getAccountByRiotId('Faker', 'KR1');

      expect(result).toEqual({
        puuid: 'p1',
        gameName: 'Faker',
        tagLine: 'KR1',
      });
      expect(cacheService.set).toHaveBeenCalledWith(
        'riot:account:Faker#KR1',
        result,
        24 * 60 * 60 * 1000,
      );
    });

    it('캐시가 있으면 Riot API를 호출하지 않는다', async () => {
      cacheService.get.mockResolvedValue({ puuid: 'cached' });

      const result = await service.getAccountByRiotId('Faker', 'KR1');

      expect(result).toEqual({ puuid: 'cached' });
      expect(riotHttpService.getContinental).not.toHaveBeenCalled();
    });

    it('404면 SummonerNotFoundException을 던진다', async () => {
      riotHttpService.getContinental.mockRejectedValue(axiosError(404));

      await expect(
        service.getAccountByRiotId('Nobody', 'KR1'),
      ).rejects.toBeInstanceOf(SummonerNotFoundException);
    });

    it('400이면 InvalidRiotIdException을 던진다', async () => {
      riotHttpService.getContinental.mockRejectedValue(axiosError(400));

      await expect(
        service.getAccountByRiotId('', 'KR1'),
      ).rejects.toBeInstanceOf(InvalidRiotIdException);
    });

    it('401/403이면 RiotApiKeyException을 던진다', async () => {
      riotHttpService.getContinental.mockRejectedValue(axiosError(403));

      await expect(
        service.getAccountByRiotId('Faker', 'KR1'),
      ).rejects.toBeInstanceOf(RiotApiKeyException);
    });

    it('429가 재시도 소진 후 올라오면 RateLimitException을 던진다', async () => {
      riotHttpService.getContinental.mockRejectedValue(axiosError(429));

      await expect(
        service.getAccountByRiotId('Faker', 'KR1'),
      ).rejects.toBeInstanceOf(RateLimitException);
    });

    it('5xx면 RiotApiUnavailableException을 던진다', async () => {
      riotHttpService.getContinental.mockRejectedValue(axiosError(503));

      await expect(
        service.getAccountByRiotId('Faker', 'KR1'),
      ).rejects.toBeInstanceOf(RiotApiUnavailableException);
    });
  });

  describe('getSoloRankEntry', () => {
    it('솔로랭크 항목이 있으면 반환한다', async () => {
      riotHttpService.getPlatform.mockResolvedValue([
        { queueType: 'RANKED_FLEX_SR', tier: 'GOLD' },
        { queueType: 'RANKED_SOLO_5x5', tier: 'DIAMOND' },
      ]);

      const result = await service.getSoloRankEntry('p1');

      expect(result).toEqual({ queueType: 'RANKED_SOLO_5x5', tier: 'DIAMOND' });
    });

    it('언랭(솔로랭크 항목 없음)이면 null을 반환한다 — 예외가 아니다', async () => {
      riotHttpService.getPlatform.mockResolvedValue([
        { queueType: 'RANKED_FLEX_SR', tier: 'GOLD' },
      ]);

      const result = await service.getSoloRankEntry('p1');

      expect(result).toBeNull();
    });

    it('null 결과도 캐싱해서 재조회를 막는다', async () => {
      riotHttpService.getPlatform.mockResolvedValue([]);

      await service.getSoloRankEntry('p1');

      expect(cacheService.set).toHaveBeenCalledWith(
        'riot:league:p1',
        null,
        30 * 60 * 1000,
      );
    });
  });

  describe('getSummonerByPuuid', () => {
    it('정상 조회 시 소환사 정보를 반환한다', async () => {
      riotHttpService.getPlatform.mockResolvedValue({
        puuid: 'p1',
        profileIconId: 1,
        summonerLevel: 100,
      });

      const result = await service.getSummonerByPuuid('p1');

      expect(result).toEqual({
        puuid: 'p1',
        profileIconId: 1,
        summonerLevel: 100,
      });
    });
  });
});
