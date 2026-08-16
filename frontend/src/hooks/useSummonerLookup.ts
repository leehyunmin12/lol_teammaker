import { useCallback, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchSummoner } from '@/api/summoner';

// riotId를 쿼리 키로 캐싱하므로, 같은 Riot ID를 다시 blur해도 네트워크 재호출 없이
// 캐시된 결과를 그대로 보여준다 (staleTime: Infinity — 같은 세션 안에서는 티어가 바뀌지 않는다고 가정).
export function useSummonerLookup() {
  const [lookupRiotId, setLookupRiotId] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['summoner', lookupRiotId],
    queryFn: () => fetchSummoner(lookupRiotId!),
    enabled: lookupRiotId !== null && lookupRiotId.length > 0,
    staleTime: Infinity,
    retry: false,
  });

  // 타이핑 중에는 호출하지 않고, blur 시점에만 이 함수를 호출해 조회를 트리거한다.
  const lookup = useCallback((riotId: string) => {
    setLookupRiotId(riotId);
  }, []);

  const clear = useCallback(() => {
    setLookupRiotId(null);
  }, []);

  return { ...query, lookup, clear };
}
