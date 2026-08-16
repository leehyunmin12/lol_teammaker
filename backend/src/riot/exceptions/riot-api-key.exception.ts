import { HttpException, HttpStatus } from '@nestjs/common';

// 401(키 누락/오타) 또는 403(만료된 키)일 때 던진다.
// Personal API Key는 24시간마다 만료되므로 403은 대부분 재발급이 필요한 상황이다.
export class RiotApiKeyException extends HttpException {
  constructor(status: HttpStatus.UNAUTHORIZED | HttpStatus.FORBIDDEN) {
    super(
      'Riot API 키가 유효하지 않습니다. Riot Developer Portal에서 키를 재발급받아 .env의 RIOT_API_KEY를 갱신하세요 (Personal Key는 24시간마다 만료됩니다).',
      status,
    );
  }
}
