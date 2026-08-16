import { http } from '@/api/http';
import { toApiError } from '@/api/errors';
import type { ApiSuccessResponse, BalanceRequestBody, TeamResult } from '@/types/api';

export async function postBalance(body: BalanceRequestBody): Promise<TeamResult[]> {
  try {
    const res = await http.post<ApiSuccessResponse<TeamResult[]>>('/balance', body);
    return res.data.data;
  } catch (error) {
    throw toApiError(error, '팀 나누기에 실패했습니다');
  }
}
