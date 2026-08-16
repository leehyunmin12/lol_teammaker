import { HttpException, HttpStatus } from '@nestjs/common';

export class InvalidRiotIdException extends HttpException {
  constructor(gameName: string, tagLine: string) {
    super(
      `유효하지 않은 Riot ID입니다: ${gameName}#${tagLine}`,
      HttpStatus.BAD_REQUEST,
    );
  }
}
