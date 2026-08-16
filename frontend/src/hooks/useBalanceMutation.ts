import { useMutation } from '@tanstack/react-query';
import { postBalance } from '@/api/balance';
import type { ApiError } from '@/api/errors';
import type { BalanceRequestBody, TeamResult } from '@/types/api';

export function useBalanceMutation() {
  return useMutation<TeamResult[], ApiError, BalanceRequestBody>({
    mutationFn: postBalance,
  });
}
