import { useEffect, useState } from 'react';

interface ProgressOverlayProps {
  riotIds: string[];
}

const STEP_INTERVAL_MS = 180;

// POST /balance는 단일 요청/응답이라 서버가 실제로 몇 번째 참가자를 조회 중인지
// 프론트가 알 방법이 없다. 완료 직전(전체 - 1)까지만 단계적으로 채워서 "진행 중" 느낌을
// 주고, 실제 응답이 오면 부모가 이 컴포넌트를 즉시 언마운트해 진행률을 마무리한다.
export function ProgressOverlay({ riotIds }: ProgressOverlayProps) {
  const total = riotIds.length;
  const [completedCount, setCompletedCount] = useState(0);

  useEffect(() => {
    if (completedCount >= total - 1) return;
    const timer = setTimeout(() => {
      setCompletedCount((count) => Math.min(count + 1, total - 1));
    }, STEP_INTERVAL_MS);
    return () => clearTimeout(timer);
  }, [completedCount, total]);

  const percent = total > 0 ? Math.round((completedCount / total) * 100) : 0;

  return (
    <div
      role="alertdialog"
      aria-busy="true"
      aria-label="전적 조회 중"
      className="fixed inset-0 z-50 flex items-center justify-center bg-bg/70"
    >
      <div className="w-overlay-card rounded-card border border-card-border bg-card p-6">
        <h2 className="text-lg font-semibold text-text">전적 조회 중</h2>
        <p className="mt-1 text-sm text-text-muted">
          {completedCount}/{total}명 전적 조회 중...
        </p>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-field">
          <div
            className="h-full rounded-full bg-team-blue transition-all duration-200"
            style={{ width: `${percent}%` }}
          />
        </div>

        <ul className="mt-5 max-h-64 space-y-2 overflow-y-auto">
          {riotIds.map((riotId, index) => {
            const done = index < completedCount;
            return (
              <li key={`${riotId}-${index}`} className="flex items-center gap-2 text-sm">
                {done ? (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-4 w-4 shrink-0 text-team-blue"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12l4 4 10-10" />
                  </svg>
                ) : (
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-text-muted border-t-transparent"
                  />
                )}
                <span className={done ? 'text-text' : 'text-text-muted'}>{riotId}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
