import { useId } from 'react';
import type { Division, Tier } from '@/types/api';
import { APEX_TIERS, TIER_BADGE_CLASSES, TIER_LABEL_KO, UNRANKED_TOOLTIP_KO } from '@/constants/tier';
import { cn } from '@/utils/cn';

interface TierBadgeProps {
  tier: Tier;
  division: Division | null;
  isUnranked: boolean;
  className?: string;
}

export function TierBadge({ tier, division, isUnranked, className }: TierBadgeProps) {
  const tooltipId = useId();
  const label = isUnranked
    ? '언랭'
    : APEX_TIERS.has(tier)
      ? TIER_LABEL_KO[tier]
      : `${TIER_LABEL_KO[tier]} ${division ?? ''}`.trim();
  const colorClasses = isUnranked ? TIER_BADGE_CLASSES.UNRANKED : TIER_BADGE_CLASSES[tier];

  const badge = (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium',
        colorClasses,
        className,
      )}
      aria-describedby={isUnranked ? tooltipId : undefined}
      tabIndex={isUnranked ? 0 : undefined}
    >
      {label}
    </span>
  );

  if (!isUnranked) {
    return badge;
  }

  return (
    <span className="group relative inline-flex">
      {badge}
      <span
        id={tooltipId}
        role="tooltip"
        className="pointer-events-none absolute -top-2 left-1/2 z-10 w-max max-w-[220px] -translate-x-1/2 -translate-y-full rounded-field border border-card-border bg-card px-2 py-1 text-xs text-text-muted opacity-0 shadow-none transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
      >
        {UNRANKED_TOOLTIP_KO}
      </span>
    </span>
  );
}
