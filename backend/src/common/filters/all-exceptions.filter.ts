import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import { isAxiosError } from 'axios';
import { ApiErrorResponse } from '../types';

// Riot API 에러 코드. riot 모듈이 axios로 호출하다 만나는 상태코드를
// 우리 서비스만의 에러 코드로 바꿔서 프론트가 Riot API를 몰라도 되게 한다.
enum ErrorCode {
  RIOT_UNAUTHORIZED = 'RIOT_UNAUTHORIZED', // 401 — API 키 누락/오타
  RIOT_FORBIDDEN = 'RIOT_FORBIDDEN', // 403 — API 키 만료(Personal Key 24시간)
  RIOT_NOT_FOUND = 'RIOT_NOT_FOUND', // 404 — 존재하지 않는 Riot ID
  RIOT_RATE_LIMITED = 'RIOT_RATE_LIMITED', // 429 — rate limit 초과
  RIOT_SERVICE_UNAVAILABLE = 'RIOT_SERVICE_UNAVAILABLE', // 503 — Riot 측 장애
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  UNPROCESSABLE_ENTITY = 'UNPROCESSABLE_ENTITY', // 422 — balance 모듈의 부분 실패/조합 불가
  INTERNAL_SERVER_ERROR = 'INTERNAL_SERVER_ERROR',
}

const RIOT_STATUS_TO_ERROR_CODE: Partial<Record<number, ErrorCode>> = {
  400: ErrorCode.VALIDATION_ERROR,
  401: ErrorCode.RIOT_UNAUTHORIZED,
  403: ErrorCode.RIOT_FORBIDDEN,
  404: ErrorCode.RIOT_NOT_FOUND,
  422: ErrorCode.UNPROCESSABLE_ENTITY,
  429: ErrorCode.RIOT_RATE_LIMITED,
  503: ErrorCode.RIOT_SERVICE_UNAVAILABLE,
};

// 컨트롤러까지 올라온 모든 예외를 { success:false, error } 형태로 통일해서 응답한다.
// 실제 axios 재시도/큐잉은 riot 모듈(RiotHttpService) 책임이고, 여기서는 riot 모듈이
// 재시도를 다 소진하고 던진 도메인 예외를 최종적으로 코드로 바꿔주는 역할만 한다.
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const { status, body } = this.resolve(exception);

    this.logger.error(exception instanceof Error ? exception.stack : exception);
    response.status(status).json(body);
  }

  private resolve(exception: unknown): {
    status: number;
    body: ApiErrorResponse;
  } {
    if (isAxiosError(exception)) {
      const status =
        exception.response?.status ?? HttpStatus.SERVICE_UNAVAILABLE;
      const code =
        RIOT_STATUS_TO_ERROR_CODE[status] ?? ErrorCode.INTERNAL_SERVER_ERROR;
      return {
        status,
        body: { success: false, error: { code, message: exception.message } },
      };
    }

    if (exception instanceof HttpException) {
      // riot/balance 모듈의 도메인 예외도 전부 여기로 들어오므로,
      // axios 에러와 같은 매핑 테이블을 재사용해서 코드를 일관되게 붙인다.
      const status = exception.getStatus();
      const code =
        RIOT_STATUS_TO_ERROR_CODE[status] ?? ErrorCode.INTERNAL_SERVER_ERROR;
      return {
        status,
        body: {
          success: false,
          error: {
            code,
            message: this.extractMessage(exception),
            details: this.extractDetails(exception),
          },
        },
      };
    }

    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      body: {
        success: false,
        error: {
          code: ErrorCode.INTERNAL_SERVER_ERROR,
          message: '알 수 없는 서버 오류가 발생했습니다',
        },
      },
    };
  }

  // ValidationPipe의 기본 exceptionFactory는 message에 필드별 에러 문자열 배열을 담아 던진다.
  // exception.message(=Nest가 만든 "Bad Request Exception" 같은 뭉뚱그린 문구)를 그대로 쓰면
  // 정작 뭐가 잘못됐는지 알 수 없어서, getResponse().message가 배열/문자열이면 그걸 우선 쓴다.
  private extractMessage(exception: HttpException): string {
    const response = exception.getResponse();
    if (
      typeof response === 'object' &&
      response !== null &&
      'message' in response
    ) {
      const message = response.message;
      if (Array.isArray(message)) {
        return message.join(', ');
      }
      if (typeof message === 'string') {
        return message;
      }
    }
    return exception.message;
  }

  // 예외가 super()에 { message, details } 형태의 객체를 넘겼다면 details를 그대로 응답에 실어준다.
  // 이 필터가 특정 예외 클래스(PartialSummonerFailureException 등)를 몰라도 되게 하는 범용 통로.
  private extractDetails(exception: HttpException): unknown {
    const response = exception.getResponse();
    if (
      typeof response === 'object' &&
      response !== null &&
      'details' in response
    ) {
      return response.details;
    }
    return undefined;
  }
}
