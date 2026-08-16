// Summoner-v4: GET /lol/summoner/v4/summoners/by-puuid/{puuid} 원본 응답.
// 우리 서비스가 실제로 쓰는 건 profileIconId, summonerLevel뿐이지만 원본 형태 그대로 정의해둔다.
export interface RiotSummonerDto {
  id: string;
  accountId: string;
  puuid: string;
  profileIconId: number;
  revisionDate: number;
  summonerLevel: number;
}
