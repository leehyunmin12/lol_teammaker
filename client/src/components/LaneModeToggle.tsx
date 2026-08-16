import type { LaneMode } from '@/types/api';
import { cn } from '@/utils/cn';

interface LaneModeToggleProps {
  value: LaneMode;
  onChange: (mode: LaneMode) => void;
}

const OPTIONS: { value: LaneMode; label: string }[] = [
  { value: 'STRICT', label: '라인 맞추기' },
  { value: 'FLEXIBLE', label: '점수만' },
];

export function LaneModeToggle({ value, onChange }: LaneModeToggleProps) {
  return (
    <div
      role="radiogroup"
      aria-label="라인 모드"
      className="inline-flex rounded-field border border-card-border bg-field p-1"
    >
      {OPTIONS.map((option) => {
        const isActive = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onChange(option.value)}
            className={cn(
              'rounded-field px-3 py-1.5 text-sm font-medium transition-colors',
              isActive ? 'bg-team-blue text-text' : 'text-text-muted hover:text-text',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
