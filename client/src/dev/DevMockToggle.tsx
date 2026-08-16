interface DevMockToggleProps {
  onTrigger: () => void;
  disabled?: boolean;
}

// import.meta.env.DEV일 때만 렌더되는 개발용 플로팅 버튼.
// 백엔드 없이 화면 2(진행 오버레이)·3(결과 화면)을 더미 데이터로 바로 확인할 수 있게 한다.
export function DevMockToggle({ onTrigger, disabled }: DevMockToggleProps) {
  return (
    <button
      type="button"
      onClick={onTrigger}
      disabled={disabled}
      className="fixed bottom-24 right-6 z-40 rounded-field border border-card-border bg-card px-3 py-2 text-xs font-medium text-text-muted transition-colors hover:enabled:text-text disabled:opacity-50"
    >
      더미 데이터로 화면 2·3 미리보기
    </button>
  );
}
