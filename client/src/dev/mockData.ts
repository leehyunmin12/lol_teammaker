import type { SummonerProfile, TeamResult } from '@/types/api';

// 화면 2·3을 백엔드 없이 확인하기 위한 개발용 더미 데이터.
// score는 백엔드 tier-score.constants.ts 공식(티어*400 + 디비전*100 + lp, 언랭은 800 고정)을 그대로 따랐다.
const TOP_A: SummonerProfile = {
  puuid: 'mock-1',
  gameName: 'TopCarry',
  tagLine: 'KR1',
  profileIconId: 1,
  tier: 'GOLD',
  division: 'II',
  lp: 55,
  wins: 120,
  losses: 110,
  score: 1455,
  isUnranked: false,
  lane: 'TOP',
};
const JUNGLE_A: SummonerProfile = {
  puuid: 'mock-2',
  gameName: 'JungleDiff',
  tagLine: 'KR1',
  profileIconId: 2,
  tier: 'PLATINUM',
  division: 'III',
  lp: 20,
  wins: 200,
  losses: 180,
  score: 1720,
  isUnranked: false,
  lane: 'JUNGLE',
};
const MID_A: SummonerProfile = {
  puuid: 'mock-3',
  gameName: 'MidOrFeed',
  tagLine: 'KR1',
  profileIconId: 3,
  tier: 'DIAMOND',
  division: 'IV',
  lp: 10,
  wins: 300,
  losses: 290,
  score: 2410,
  isUnranked: false,
  lane: 'MID',
};
const ADC_A: SummonerProfile = {
  puuid: 'mock-4',
  gameName: 'HyperCarryADC',
  tagLine: 'KR1',
  profileIconId: 4,
  tier: 'GOLD',
  division: 'I',
  lp: 80,
  wins: 150,
  losses: 140,
  score: 1580,
  isUnranked: false,
  lane: 'ADC',
};
const SUPPORT_A: SummonerProfile = {
  puuid: 'mock-5',
  gameName: 'ShieldWall',
  tagLine: 'KR1',
  profileIconId: 5,
  tier: 'SILVER',
  division: 'II',
  lp: 30,
  wins: 90,
  losses: 95,
  score: 1030,
  isUnranked: false,
  lane: 'SUPPORT',
};
const TOP_B: SummonerProfile = {
  puuid: 'mock-6',
  gameName: 'SplitPusher',
  tagLine: 'KR1',
  profileIconId: 6,
  tier: 'EMERALD',
  division: 'III',
  lp: 15,
  wins: 180,
  losses: 170,
  score: 2115,
  isUnranked: false,
  lane: 'TOP',
};
const JUNGLE_B: SummonerProfile = {
  puuid: 'mock-7',
  gameName: 'GankMaster',
  tagLine: 'KR1',
  profileIconId: 7,
  tier: 'GOLD',
  division: 'IV',
  lp: 90,
  wins: 130,
  losses: 125,
  score: 1290,
  isUnranked: false,
  lane: 'JUNGLE',
};
const MID_B: SummonerProfile = {
  puuid: 'mock-8',
  gameName: 'WaveClear',
  tagLine: 'KR1',
  profileIconId: 8,
  tier: 'PLATINUM',
  division: 'II',
  lp: 45,
  wins: 210,
  losses: 200,
  score: 1845,
  isUnranked: false,
  lane: 'MID',
};
const ADC_B: SummonerProfile = {
  puuid: 'mock-9',
  gameName: 'LastHitPro',
  tagLine: 'KR1',
  profileIconId: 9,
  tier: 'SILVER',
  division: 'I',
  lp: 60,
  wins: 100,
  losses: 105,
  score: 1160,
  isUnranked: false,
  lane: 'ADC',
};
// 언랭 뱃지/툴팁 미리보기용.
const SUPPORT_B: SummonerProfile = {
  puuid: 'mock-10',
  gameName: 'NewSupport',
  tagLine: 'KR1',
  profileIconId: 10,
  tier: 'SILVER',
  division: 'IV',
  lp: 0,
  wins: 10,
  losses: 15,
  score: 800,
  isUnranked: true,
  lane: 'SUPPORT',
};

export const MOCK_PLAYER_POOL = [
  TOP_A,
  JUNGLE_A,
  MID_A,
  ADC_A,
  SUPPORT_A,
  TOP_B,
  JUNGLE_B,
  MID_B,
  ADC_B,
  SUPPORT_B,
];

export const MOCK_RIOT_IDS = MOCK_PLAYER_POOL.map((p) => `${p.gameName}#${p.tagLine}`);

// scoreDiff 오름차순(균형이 좋은 조합 먼저)으로 정렬된 3개 조합.
export const MOCK_TEAM_RESULTS: TeamResult[] = [
  {
    blue: [TOP_A, JUNGLE_A, MID_A, ADC_B, SUPPORT_A],
    red: [TOP_B, JUNGLE_B, MID_B, ADC_A, SUPPORT_B],
    blueScore: 7775,
    redScore: 7630,
    scoreDiff: 145,
    winRate: { blue: 50, red: 50 },
  },
  {
    blue: [TOP_A, JUNGLE_A, MID_A, ADC_A, SUPPORT_A],
    red: [TOP_B, JUNGLE_B, MID_B, ADC_B, SUPPORT_B],
    blueScore: 8195,
    redScore: 7210,
    scoreDiff: 985,
    winRate: { blue: 53, red: 47 },
  },
  {
    blue: [TOP_B, JUNGLE_A, MID_A, ADC_A, SUPPORT_A],
    red: [TOP_A, JUNGLE_B, MID_B, ADC_B, SUPPORT_B],
    blueScore: 8855,
    redScore: 6550,
    scoreDiff: 2305,
    winRate: { blue: 57, red: 43 },
  },
];
