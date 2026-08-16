import { isAxiosError } from 'axios';
import type { ApiErrorResponse } from '@/types/api';

// 백엔드 AllExceptionsFilter가 항상 { success:false, error:{ code, message, details? } }
// 형태로 응답하므로, axios 에러를 이 형태로 정규화해서 컴포넌트가 항상 message/code/details만 보게 한다.
export class ApiError extends Error {
  code: string;
  details?: ApiErrorResponse['error']['details'];

  constructor(error: ApiErrorResponse['error']) {
    super(error.message);
    this.name = 'ApiError';
    this.code = error.code;
    this.details = error.details;
  }
}

export function toApiError(error: unknown, fallbackMessage: string): ApiError {
  if (isAxiosError<ApiErrorResponse>(error) && error.response?.data?.error) {
    return new ApiError(error.response.data.error);
  }
  return new ApiError({ code: 'UNKNOWN', message: fallbackMessage });
}
