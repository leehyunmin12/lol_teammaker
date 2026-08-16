import { LaneIcon } from '@/components/common/LaneIcon';
import { TierBadge } from '@/components/common/TierBadge';
import type { SummonerProfile } from '@/types/api';
import { cn } from '@/utils/cn';

interface PlayerResultRowProps {
  profile: SummonerProfile;
  team: 'blue' | 'red';
}

export function PlayerResultRow({ profile, team }: PlayerResultRowProps) {
  return (
    <div className="flex items-center gap-3 py-2.5">
      <span
        aria-hidden="true"
        className={cn('h-8 w-1 shrink-0 rounded-full', team === 'blue' ? 'bg-team-blue' : 'bg-team-red')}
      />
      {/* 배치 조회 결과는 항상 lane이 채워진다 (SummonerProfile 주석 참고). */}
      <LaneIcon lane={profile.lane!} className="h-4 w-4 shrink-0 text-text-muted" />
      <span className="flex-1 truncate text-sm text-text">
        {profile.gameName}#{profile.tagLine}
      </span>
      <TierBadge tier={profile.tier} division={profile.division} isUnranked={profile.isUnranked} />
      <span className="w-14 shrink-0 text-right text-sm text-text-muted">
        {profile.score.toLocaleString()}
      </span>
    </div>
  );
}
