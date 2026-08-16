// League-v4: GET /lol/league/v4/entries/by-puuid/{puuid} 응답 배열의 원소 하나.
// queueType이 'RANKED_SOLO_5x5'가 아닌 항목(자유랭크 등)도 같이 내려오므로 호출부에서 필터링해야 한다.
export interface RiotLeagueEntryDto {
  leagueId: string;
  puuid: string;
  queueType: string;
  tier: string;
  rank: string;
  leaguePoints: number;
  wins: number;
  losses: number;
  hotStreak: boolean;
  veteran: boolean;
  freshBlood: boolean;
  inactive: boolean;
}
