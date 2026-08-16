import { ConfigService } from '@nestjs/config';

// Riot API는 도메인마다 요청을 받는 서버(라우팅)가 다르다.
// - Account-v1 (Riot ID → puuid 조회): Continental 라우팅 → https://{region}.api.riotgames.com (예: asia)
// - Summoner-v4, League-v4 (레벨/티어 조회): Platform 라우팅 → https://{platform}.api.riotgames.com (예: kr)
// 라인은 사용자가 직접 입력받기로 해서 Match-v5(Continental 라우팅)는 이번 스코프에서 쓰지 않는다.
export function getContinentalBaseUrl(
  configService: ConfigService<Record<string, unknown>, true>,
): string {
  const region = configService.get<string>('RIOT_REGION');
  return `https://${region}.api.riotgames.com`;
}

export function getPlatformBaseUrl(
  configService: ConfigService<Record<string, unknown>, true>,
): string {
  const platform = configService.get<string>('RIOT_PLATFORM');
  return `https://${platform}.api.riotgames.com`;
}
