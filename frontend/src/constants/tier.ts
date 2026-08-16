import type { Tier } from '@/types/api';

export const TIER_LABEL_KO: Record<Tier, string> = {
  IRON: '아이언',
  BRONZE: '브론즈',
  SILVER: '실버',
  GOLD: '골드',
  PLATINUM: '플래티넘',
  EMERALD: '에메랄드',
  DIAMOND: '다이아',
  MASTER: '마스터',
  GRANDMASTER: '그랜드마스터',
  CHALLENGER: '챌린저',
};

// MASTER 이상은 division이 없다 (서버 division.enum.ts 주석과 동일한 규칙).
export const APEX_TIERS: ReadonlySet<Tier> = new Set([
  'MASTER',
  'GRANDMASTER',
  'CHALLENGER',
]);

// tailwind.config.ts의 colors.tier.* 와 1:1 대응. Tailwind가 정적으로 클래스를
// 스캔하므로 템플릿 리터럴로 동적 생성하지 않고 완전한 클래스명을 그대로 나열한다.
export const TIER_BADGE_CLASSES: Record<Tier | 'UNRANKED', string> = {
  IRON: 'bg-tier-iron/15 text-tier-iron border-tier-iron/40',
  BRONZE: 'bg-tier-bronze/15 text-tier-bronze border-tier-bronze/40',
  SILVER: 'bg-tier-silver/15 text-tier-silver border-tier-silver/40',
  GOLD: 'bg-tier-gold/15 text-tier-gold border-tier-gold/40',
  PLATINUM: 'bg-tier-platinum/15 text-tier-platinum border-tier-platinum/40',
  EMERALD: 'bg-tier-emerald/15 text-tier-emerald border-tier-emerald/40',
  DIAMOND: 'bg-tier-diamond/15 text-tier-diamond border-tier-diamond/40',
  MASTER: 'bg-tier-master/15 text-tier-master border-tier-master/40',
  GRANDMASTER:
    'bg-tier-grandmaster/15 text-tier-grandmaster border-tier-grandmaster/40',
  CHALLENGER:
    'bg-tier-challenger/15 text-tier-challenger border-tier-challenger/40',
  UNRANKED: 'bg-tier-unranked/15 text-tier-unranked border-tier-unranked/40',
};

// 백엔드 tier-score.constants.ts의 UNRANKED_SCORE(800) 기준과 동일한 문구.
export const UNRANKED_TOOLTIP_KO = '실버4 기준(800점)으로 계산됩니다';
