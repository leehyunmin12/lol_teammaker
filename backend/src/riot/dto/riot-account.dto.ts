// Account-v1: GET /riot/account/v1/accounts/by-riot-id/{gameName}/{tagLine} 원본 응답
export interface RiotAccountDto {
  puuid: string;
  gameName: string;
  tagLine: string;
}
