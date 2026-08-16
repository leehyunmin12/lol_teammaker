// 전역 예외 필터(에러)와 전역 인터셉터(성공)가 이 두 형태로 응답을 통일한다.
// 프론트는 항상 success 필드만 보고 분기하면 된다.
export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    // 일부 예외(예: balance 모듈의 부분 실패)는 메시지만으로 부족해서 구조화된 부가 정보를 실어야 한다.
    // 필터가 특정 예외 클래스를 알 필요 없게, 있으면 그대로 실어주는 범용 필드로 둔다.
    details?: unknown;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;
