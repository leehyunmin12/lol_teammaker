import { HttpException, HttpStatus } from '@nestjs/common';

export class SummonerNotFoundException extends HttpException {
  constructor(identifier: string) {
    super(`소환사를 찾을 수 없습니다: ${identifier}`, HttpStatus.NOT_FOUND);
  }
}
