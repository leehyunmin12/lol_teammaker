import { HttpException, HttpStatus } from '@nestjs/common';

// RiotHttpService가 429를 최대 3회 재시도(Retry-After 대기)하고도 실패했을 때만 던진다.
export class RateLimitException extends HttpException {
  constructor() {
    super(
      'Riot API 요청 한도를 초과했습니다. 잠시 후 다시 시도해주세요.',
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }
}
