interface WinRateBarProps {
  blue: number;
  red: number;
}

export function WinRateBar({ blue, red }: WinRateBarProps) {
  return (
    <div className="w-full">
      <div className="flex h-2 w-full overflow-hidden rounded-full bg-field">
        <div className="h-full bg-team-blue" style={{ width: `${blue}%` }} />
        <div className="h-full bg-team-red" style={{ width: `${red}%` }} />
      </div>
      <div className="mt-2 flex justify-between text-xs text-text-muted">
        <span>{blue}% 승리 예상</span>
        <span>{red}%</span>
      </div>
    </div>
  );
}
