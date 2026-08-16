import type { SVGProps } from 'react';
import type { Lane } from '@/types/api';
import { LANE_LABEL_KO } from '@/constants/lane';

interface LaneIconProps {
  lane: Lane;
  className?: string;
}

const svgProps: SVGProps<SVGSVGElement> = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

function LanePath({ lane }: { lane: Lane }) {
  switch (lane) {
    case 'TOP':
      // 위를 향하는 화살표 — 탑 라인의 방향성을 표현.
      return <path d="M12 5v14M6 11l6-6 6 6" />;
    case 'JUNGLE':
      // 잎 모양 — 정글 지형을 표현.
      return (
        <>
          <path d="M12 3c4 2 6 6 6 10a6 6 0 0 1-12 0c0-4 2-8 6-10Z" />
          <path d="M12 9v10" />
        </>
      );
    case 'MID':
      // 4방향 별(다이아몬드) — 맵 중앙을 표현.
      return <path d="M12 3l3 6 6 3-6 3-3 6-3-6-6-3 6-3 3-6Z" />;
    case 'ADC':
      // 조준선(크로스헤어) — 원거리 딜러를 표현.
      return (
        <>
          <circle cx="12" cy="12" r="7" />
          <circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
        </>
      );
    case 'SUPPORT':
      // 방패 — 서포터의 보호 역할을 표현.
      return (
        <>
          <path d="M12 3l7 3v5c0 5-3.5 8-7 10-3.5-2-7-5-7-10V6l7-3Z" />
          <path d="M9 11h6" />
        </>
      );
  }
}

export function LaneIcon({ lane, className }: LaneIconProps) {
  return (
    <svg {...svgProps} className={className} role="img" aria-label={LANE_LABEL_KO[lane]}>
      <LanePath lane={lane} />
    </svg>
  );
}
