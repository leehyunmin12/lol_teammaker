import { Injectable } from '@nestjs/common';
import { RiotApiService } from '../riot/riot-api.service';
import {
  RiotAccountDto,
  RiotSummonerDto,
  RiotLeagueEntryDto,
} from '../riot/dto';
import { TierScoreService } from './tier-score.service';
import { RiotIdParser } from './riot-id-parser';
import { APEX_TIERS, TIER_SCORE_CONSTANTS } from './tier-score.constants';
import { Lane, Tier, SummonerProfile } from '../common/types';

export interface SummonerInput {
  riotId: string;
  lane: Lane;
}

export interface GetProfilesResult {
  success: SummonerProfile[];
  failed: { riotId: string; reason: string }[];
}

// Riot ID → SummonerProfile 가공 담당. RiotApiService(원본 조회 + 캐싱)만 알면 되고,
// axios/Riot 응답 구조는 몰라도 된다.
@Injectable()
export class SummonerService {
  constructor(
    private readonly riotApiService: RiotApiService,
    private readonly tierScoreService: TierScoreService,
  ) {}

  async getProfile(riotId: string, lane?: Lane): Promise<SummonerProfile> {
    const { gameName, tagLine } = RiotIdParser.parse(riotId);

    const account = await this.riotApiService.getAccountByRiotId(
      gameName,
      tagLine,
    );
    const [summoner, soloEntry] = await Promise.all([
      this.riotApiService.getSummonerByPuuid(account.puuid),
      this.riotApiService.getSoloRankEntry(account.puuid),
    ]);

    return this.assembleProfile(account, summoner, soloEntry, lane);
  }

  // 10명을 한 번에 조회한다. Promise.all은 하나만 실패해도 전체가 reject되므로 쓰지 않는다 —
  // 개별 실패를 허용해서 "N번만 다시 입력하세요"를 프론트가 보여줄 수 있게 한다.
  // 동시성 제한은 riot 모듈(RiotHttpService)의 PQueue가 앱 전역에서 이미 처리하고 있어서
  // 여기서 별도로 큐를 만들 필요는 없다.
  async getProfiles(inputs: SummonerInput[]): Promise<GetProfilesResult> {
    const settled = await Promise.allSettled(
      inputs.map((input) => this.getProfile(input.riotId, input.lane)),
    );

    const success: SummonerProfile[] = [];
    const failed: { riotId: string; reason: string }[] = [];

    settled.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        success.push(result.value);
      } else {
        const reason =
          result.reason instanceof Error
            ? result.reason.message
            : String(result.reason);
        failed.push({ riotId: inputs[index].riotId, reason });
      }
    });

    return { success, failed };
  }

  private assembleProfile(
    account: RiotAccountDto,
    summoner: RiotSummonerDto,
    soloEntry: RiotLeagueEntryDto | null,
    lane?: Lane,
  ): SummonerProfile {
    const base = {
      puuid: account.puuid,
      gameName: account.gameName,
      tagLine: account.tagLine,
      profileIconId: summoner.profileIconId,
      lane,
    };

    // 언랭(솔로랭크 기록 없음)은 실패가 아니라 정상 케이스라 기본 점수를 부여한다.
    if (soloEntry === null) {
      return {
        ...base,
        tier: TIER_SCORE_CONSTANTS.UNRANKED_TIER,
        division: TIER_SCORE_CONSTANTS.UNRANKED_DIVISION,
        lp: 0,
        wins: 0,
        losses: 0,
        score: TIER_SCORE_CONSTANTS.UNRANKED_SCORE,
        isUnranked: true,
      };
    }

    const tier = soloEntry.tier as Tier;
    // Riot API는 MASTER 이상에도 rank 필드를 내려주지만 항상 "I" 고정값이라 의미가 없어 버린다.
    const division = APEX_TIERS.has(tier)
      ? null
      : (soloEntry.rank as SummonerProfile['division']);

    return {
      ...base,
      tier,
      division,
      lp: soloEntry.leaguePoints,
      wins: soloEntry.wins,
      losses: soloEntry.losses,
      score: this.tierScoreService.tierToScore(
        tier,
        division,
        soloEntry.leaguePoints,
      ),
      isUnranked: false,
    };
  }
}
