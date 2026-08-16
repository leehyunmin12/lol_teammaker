import { HttpException, HttpStatus } from '@nestjs/common';

// RiotHttpService가 503/504를 재시도하고도 실패했거나, 500/502 등 재시도 대상이 아닌 5xx를 받았을 때 던진다.
export class RiotApiUnavailableException extends HttpException {
  constructor() {
    super(
      'Riot API 서버에 일시적으로 접속할 수 없습니다. 잠시 후 다시 시도해주세요.',
      HttpStatus.SERVICE_UNAVAILABLE,
    );
  }
}
