import { PlayerResultRow } from '@/components/PlayerResultRow';
import { LANE_ORDER } from '@/constants/lane';
import type { SummonerProfile } from '@/types/api';
import { cn } from '@/utils/cn';

interface TeamCardProps {
  team: 'blue' | 'red';
  teamName: string;
  totalScore: number;
  players: SummonerProfile[];
}

export function TeamCard({ team, teamName, totalScore, players }: TeamCardProps) {
  const sorted = [...players].sort(
    (a, b) => LANE_ORDER.indexOf(a.lane!) - LANE_ORDER.indexOf(b.lane!),
  );

  return (
    <div className="w-team-card rounded-card border border-card-border bg-card p-5">
      <div className="mb-2 flex items-center justify-between">
        <h3 className={cn('text-base font-semibold', team === 'blue' ? 'text-team-blue' : 'text-team-red')}>
          {teamName}
        </h3>
        <span className="text-xl font-semibold text-text">{totalScore.toLocaleString()}</span>
      </div>
      <div className="divide-y divide-card-border">
        {sorted.map((profile) => (
          <PlayerResultRow key={profile.puuid} profile={profile} team={team} />
        ))}
      </div>
    </div>
  );
}
