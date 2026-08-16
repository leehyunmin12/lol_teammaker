export type Tier =
  | 'IRON'
  | 'BRONZE'
  | 'SILVER'
  | 'GOLD'
  | 'PLATINUM'
  | 'EMERALD'
  | 'DIAMOND'
  | 'MASTER'
  | 'GRANDMASTER'
  | 'CHALLENGER';

export type Division = 'I' | 'II' | 'III' | 'IV';

export type Lane = 'TOP' | 'JUNGLE' | 'MID' | 'ADC' | 'SUPPORT';

export type LaneMode = 'STRICT' | 'FLEXIBLE';

// 백엔드 common/types/summoner-profile.interface.ts 와 동일한 형태.
export interface SummonerProfile {
  puuid: string;
  gameName: string;
  tagLine: string;
  profileIconId: number;
  tier: Tier;
  division: Division | null; // MASTER 이상은 null
  lp: number;
  wins: number;
  losses: number;
  score: number; // IRON IV = 0 기준 네 자리 스케일. 별도 변환 없이 그대로 표시.
  isUnranked: boolean;
  lane?: Lane;
}

// 백엔드 common/types/team-result.interface.ts 와 동일한 형태.
export interface TeamResult {
  blue: SummonerProfile[];
  red: SummonerProfile[];
  blueScore: number;
  redScore: number;
  scoreDiff: number;
  winRate: { blue: number; red: number };
}

export interface FailedSummonerLookup {
  riotId: string;
  reason: string;
}

// 백엔드 common/types/api-response.interface.ts 와 동일한 형태.
export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    // PartialSummonerFailureException 등이 실어 보내는 부가 정보.
    // 422(balance 부분 실패) 응답에서는 details.failed 형태로 온다.
    details?: { failed?: FailedSummonerLookup[] } & Record<string, unknown>;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export interface BalanceRequestPlayer {
  riotId: string;
  lane: Lane;
}

export interface BalanceRequestBody {
  players: BalanceRequestPlayer[];
  laneMode: LaneMode;
}
