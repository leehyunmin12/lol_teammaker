import { http } from '@/api/http';
import { toApiError } from '@/api/errors';
import type { ApiSuccessResponse, Lane, SummonerProfile } from '@/types/api';

export async function fetchSummoner(riotId: string, lane?: Lane): Promise<SummonerProfile> {
  try {
    const res = await http.get<ApiSuccessResponse<SummonerProfile>>('/summoner', {
      params: { riotId, lane },
    });
    return res.data.data;
  } catch (error) {
    throw toApiError(error, '존재하지 않는 Riot ID');
  }
}
