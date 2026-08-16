import { ArgumentsHost, BadRequestException, HttpStatus } from '@nestjs/common';
import { AllExceptionsFilter } from './all-exceptions.filter';
import { ApiErrorResponse } from '../types';

function createHost() {
  const json = jest.fn<void, [ApiErrorResponse]>();
  const status = jest.fn().mockReturnValue({ json });
  const host = {
    switchToHttp: () => ({ getResponse: () => ({ status }) }),
  } as unknown as ArgumentsHost;
  return { host, status, json };
}

describe('AllExceptionsFilter', () => {
  const filter = new AllExceptionsFilter();

  it('ValidationPipe가 던진 필드별 에러 메시지를 "Bad Request Exception" 대신 그대로 응답에 담는다', () => {
    const { host, status, json } = createHost();
    // 실제 ValidationPipe의 기본 exceptionFactory가 던지는 형태: message가 문자열 배열.
    const exception = new BadRequestException([
      'players에 중복된 Riot ID가 있습니다',
      'lane must be a valid enum value',
    ]);

    filter.catch(exception, host);

    expect(status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
    const body = json.mock.calls[0][0];
    expect(body.success).toBe(false);
    expect(body.error.code).toBe('VALIDATION_ERROR');
    expect(body.error.message).toBe(
      'players에 중복된 Riot ID가 있습니다, lane must be a valid enum value',
    );
  });

  it('메시지가 문자열인 도메인 예외는 기존처럼 그 문자열을 그대로 쓴다', () => {
    const { host, json } = createHost();
    const exception = new BadRequestException('단일 문자열 메시지');

    filter.catch(exception, host);

    const body = json.mock.calls[0][0];
    expect(body.error.message).toBe('단일 문자열 메시지');
  });
});
