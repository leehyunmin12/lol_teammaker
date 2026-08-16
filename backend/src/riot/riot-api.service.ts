import { HttpStatus, Injectable } from '@nestjs/common';
import { isAxiosError } from 'axios';
import { RiotHttpService } from './riot-http.service';
import { CacheService } from '../common/cache/cache.service';
import { RiotAccountDto, RiotSummonerDto, RiotLeagueEntryDto } from './dto';
import {
  InvalidRiotIdException,
  RiotApiKeyException,
  SummonerNotFoundException,
  RateLimitException,
  RiotApiUnavailableException,
} from './exceptions';

const PUUID_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const SUMMONER_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const LEAGUE_CACHE_TTL_MS = 30 * 60 * 1000;
const RANKED_SOLO_QUEUE_TYPE = 'RANKED_SOLO_5x5';

// riot 모듈이 외부에 노출하는 유일한 서비스. summoner 모듈은 이 서비스만 알면 되고,
// RiotHttpService(저수준 HTTP)나 axios 에러 형태는 몰라도 된다 — 여기서 도메인 예외로 변환해서 던진다.
@Injectable()
export class RiotApiService {
  constructor(
    private readonly riotHttpService: RiotHttpService,
    private readonly cacheService: CacheService,
  ) {}

  async getAccountByRiotId(
    gameName: string,
    tagLine: string,
  ): Promise<RiotAccountDto> {
    const cacheKey = `riot:account:${gameName}#${tagLine}`;
    const cached = await this.cacheService.get<RiotAccountDto>(cacheKey);
    if (cached) {
      return cached;
    }

    const path = `/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`;
    const account = await this.call(
      () => this.riotHttpService.getContinental<RiotAccountDto>(path),
      {
        gameName,
        tagLine,
      },
    );

    await this.cacheService.set(cacheKey, account, PUUID_CACHE_TTL_MS);
    return account;
  }

  async getSummonerByPuuid(puuid: string): Promise<RiotSummonerDto> {
    const cacheKey = `riot:summoner:${puuid}`;
    const cached = await this.cacheService.get<RiotSummonerDto>(cacheKey);
    if (cached) {
      return cached;
    }

    const path = `/lol/summoner/v4/summoners/by-puuid/${encodeURIComponent(puuid)}`;
    const summoner = await this.call(
      () => this.riotHttpService.getPlatform<RiotSummonerDto>(path),
      { puuid },
    );

    await this.cacheService.set(cacheKey, summoner, SUMMONER_CACHE_TTL_MS);
    return summoner;
  }

  async getSoloRankEntry(puuid: string): Promise<RiotLeagueEntryDto | null> {
    const cacheKey = `riot:league:${puuid}`;
    const cached = await this.cacheService.get<RiotLeagueEntryDto | null>(
      cacheKey,
    );
    if (cached !== undefined) {
      return cached;
    }

    const path = `/lol/league/v4/entries/by-puuid/${encodeURIComponent(puuid)}`;
    const entries = await this.call(
      () => this.riotHttpService.getPlatform<RiotLeagueEntryDto[]>(path),
      { puuid },
    );

    // 솔로랭크 항목이 없는 건 언랭이라는 뜻이고, 이건 정상 케이스지 예외가 아니다.
    const soloEntry =
      entries.find((entry) => entry.queueType === RANKED_SOLO_QUEUE_TYPE) ??
      null;
    await this.cacheService.set(cacheKey, soloEntry, LEAGUE_CACHE_TTL_MS);
    return soloEntry;
  }

  private async call<T>(
    fn: () => Promise<T>,
    context: { gameName?: string; tagLine?: string; puuid?: string },
  ): Promise<T> {
    try {
      return await fn();
    } catch (error) {
      throw this.toDomainException(error, context);
    }
  }

  private toDomainException(
    error: unknown,
    context: { gameName?: string; tagLine?: string; puuid?: string },
  ): Error {
    if (!isAxiosError(error)) {
      return error instanceof Error ? error : new Error(String(error));
    }

    const identifier =
      context.puuid ?? `${context.gameName ?? ''}#${context.tagLine ?? ''}`;
    const status = error.response?.status;

    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return new InvalidRiotIdException(
          context.gameName ?? '',
          context.tagLine ?? '',
        );
      case HttpStatus.UNAUTHORIZED:
        return new RiotApiKeyException(HttpStatus.UNAUTHORIZED);
      case HttpStatus.FORBIDDEN:
        return new RiotApiKeyException(HttpStatus.FORBIDDEN);
      case HttpStatus.NOT_FOUND:
        return new SummonerNotFoundException(identifier);
      case HttpStatus.TOO_MANY_REQUESTS:
        return new RateLimitException();
      default:
        if (status !== undefined && status >= 500) {
          return new RiotApiUnavailableException();
        }
        return error;
    }
  }
}
