import { Tier } from './tier.enum';
import { Division } from './division.enum';
import { Lane } from './lane.enum';

// riot 모듈이 반환하는 원본 응답들을 조합해 summoner 모듈이 만들어내는 통합 프로필.
// balance 모듈은 이 형태만 알면 되고, Riot API 원본 응답 구조를 몰라도 되게 하는 경계 역할.
export interface SummonerProfile {
  puuid: string;
  gameName: string;
  tagLine: string;
  profileIconId: number;
  tier: Tier;
  division: Division | null; // Master 이상은 null
  lp: number;
  wins: number;
  losses: number;
  score: number; // tier/division/lp를 하나의 수치로 환산한 밸런싱용 점수
  isUnranked: boolean; // true면 score는 실제 티어가 아니라 언랭 기본값
  // GET /summoner 미리보기 호출처럼 라인 정보가 없는 조회도 있어서 optional로 둔다.
  // 실제 팀 배분에 쓰이는 getProfiles() 배치 호출에서는 항상 값이 채워진다.
  lane?: Lane;
}
