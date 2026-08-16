import { HttpException, HttpStatus } from '@nestjs/common';

export interface FailedSummonerLookup {
  riotId: string;
  reason: string;
}

// summoner 모듈에서 일부 Riot ID 조회가 실패했을 때 던진다. 팀 분배는 시도하지 않고,
// 실패 목록을 응답에 그대로 실어서 프론트가 "N번만 다시 입력하세요"를 보여줄 수 있게 한다.
// AllExceptionsFilter가 getResponse()의 details 필드를 그대로 응답에 실어주므로 여기 담아 넘긴다.
export class PartialSummonerFailureException extends HttpException {
  constructor(failed: FailedSummonerLookup[]) {
    super(
      { message: '일부 Riot ID 조회에 실패했습니다', details: { failed } },
      HttpStatus.UNPROCESSABLE_ENTITY,
    );
  }
}
