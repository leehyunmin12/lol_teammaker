import { Button } from '@/components/common/Button';
import { TeamCard } from '@/components/TeamCard';
import { WinRateBar } from '@/components/WinRateBar';
import type { TeamResult } from '@/types/api';

interface ResultScreenProps {
  results: TeamResult[];
  index: number;
  onCycle: () => void;
  onReset: () => void;
}

export function ResultScreen({ results, index, onCycle, onReset }: ResultScreenProps) {
  const current = results[index];

  return (
    <div className="flex flex-col items-center gap-10 py-16">
      <header className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-2xl font-semibold text-text">팀이 나뉘었어요!</h1>
        <p className="text-sm text-text-muted">
          라인별 점수를 기준으로 최대한 균형 잡힌 두 팀을 구성했어요.
        </p>
      </header>

      <div className="flex w-result-container items-start justify-between">
        <TeamCard team="blue" teamName="블루팀" totalScore={current.blueScore} players={current.blue} />

        <div className="flex w-compare-area shrink-0 flex-col items-center gap-4 pt-8 text-center">
          <div>
            <p className="text-xs text-text-muted">점수 차이</p>
            <p className="text-lg font-semibold text-text">{current.scoreDiff.toLocaleString()}</p>
          </div>
          <WinRateBar blue={current.winRate.blue} red={current.winRate.red} />
        </div>

        <TeamCard team="red" teamName="레드팀" totalScore={current.redScore} players={current.red} />
      </div>

      <div className="flex gap-3">
        <Button variant="primary" onClick={onCycle}>
          다른 조합 보기
        </Button>
        <Button variant="secondary" onClick={onReset}>
          다시 입력
        </Button>
      </div>
    </div>
  );
}
