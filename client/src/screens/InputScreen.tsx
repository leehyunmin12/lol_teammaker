import { useCallback, useMemo, useState } from 'react';
import { FormProvider, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { Button } from '@/components/common/Button';
import { LaneModeToggle } from '@/components/LaneModeToggle';
import { PlayerInputRow, type RowStatus } from '@/components/PlayerInputRow';
import { ProgressOverlay } from '@/components/ProgressOverlay';
import { LANE_ORDER, LANE_LABEL_SHORT_KO } from '@/constants/lane';
import { useBalanceMutation } from '@/hooks/useBalanceMutation';
import { normalizeRiotId } from '@/schemas/playerForm';
import type { PlayerFormValues } from '@/schemas/playerForm';
import type { FailedSummonerLookup, Lane, TeamResult } from '@/types/api';

interface ExternalRowError {
  value: string;
  reason: string;
}

const PLAYER_COUNT = 10;

function buildDefaultValues(): PlayerFormValues {
  return {
    players: Array.from({ length: PLAYER_COUNT }, (_, i) => ({
      riotId: '',
      lane: LANE_ORDER[i % LANE_ORDER.length],
    })),
    laneMode: 'FLEXIBLE',
  };
}

function getStrictLaneWarning(lanes: Lane[]): string | null {
  const counts = LANE_ORDER.reduce<Record<Lane, number>>(
    (acc, lane) => ({ ...acc, [lane]: 0 }),
    {} as Record<Lane, number>,
  );
  lanes.forEach((lane) => {
    counts[lane] += 1;
  });
  const problems = LANE_ORDER.filter((lane) => counts[lane] !== 2).map(
    (lane) => `${LANE_LABEL_SHORT_KO[lane]} ${counts[lane]}명`,
  );
  return problems.length > 0 ? problems.join(', ') : null;
}

interface InputScreenProps {
  onResult: (results: TeamResult[]) => void;
}

export function InputScreen({ onResult }: InputScreenProps) {
  const methods = useForm<PlayerFormValues>({ defaultValues: buildDefaultValues() });
  const { control, handleSubmit } = methods;
  const { fields } = useFieldArray({ control, name: 'players' });
  const balanceMutation = useBalanceMutation();
  const [submittedRiotIds, setSubmittedRiotIds] = useState<string[]>([]);
  const [externalRowErrors, setExternalRowErrors] = useState<Record<number, ExternalRowError>>({});

  const handleFormSubmit = (values: PlayerFormValues) => {
    setSubmittedRiotIds(values.players.map((p) => p.riotId.trim()));
    setExternalRowErrors({});

    balanceMutation.mutate(values, {
      onSuccess: onResult,
      onError: (error) => {
        const failed = (error.details as { failed?: FailedSummonerLookup[] } | undefined)?.failed;
        if (!failed || failed.length === 0) return;

        const rowErrors: Record<number, ExternalRowError> = {};
        failed.forEach(({ riotId, reason }) => {
          const index = values.players.findIndex(
            (p) => normalizeRiotId(p.riotId) === normalizeRiotId(riotId),
          );
          if (index !== -1) {
            rowErrors[index] = { value: values.players[index].riotId.trim(), reason };
          }
        });
        setExternalRowErrors(rowErrors);
      },
    });
  };

  const hasRowFailures = Object.keys(externalRowErrors).length > 0;

  const [rowStatuses, setRowStatuses] = useState<RowStatus[]>(
    Array<RowStatus>(PLAYER_COUNT).fill('idle'),
  );

  const handleRowStatusChange = useCallback((index: number, status: RowStatus) => {
    setRowStatuses((prev) => {
      if (prev[index] === status) return prev;
      const next = [...prev];
      next[index] = status;
      return next;
    });
  }, []);

  const watchedPlayers = useWatch({ control, name: 'players' });
  const laneMode = useWatch({ control, name: 'laneMode' });

  const duplicateKeys = useMemo(() => {
    const counts = new Map<string, number>();
    watchedPlayers.forEach((player) => {
      const normalized = normalizeRiotId(player.riotId ?? '');
      if (!normalized) return;
      counts.set(normalized, (counts.get(normalized) ?? 0) + 1);
    });
    const duplicates = new Set<string>();
    counts.forEach((count, key) => {
      if (count > 1) duplicates.add(key);
    });
    return duplicates;
  }, [watchedPlayers]);

  const filledCount = watchedPlayers.filter((p) => (p.riotId ?? '').trim().length > 0).length;

  const strictWarning =
    laneMode === 'STRICT' ? getStrictLaneWarning(watchedPlayers.map((p) => p.lane)) : null;

  const allValidated = rowStatuses.every((status) => status === 'valid');
  const canSubmit = allValidated && !strictWarning;

  return (
    <FormProvider {...methods}>
      <form
        className="flex flex-col items-center pb-32 pt-16"
        onSubmit={handleSubmit(handleFormSubmit)}
      >
        <header className="mb-10 flex w-input-row flex-col items-center gap-2 text-center">
          <h1 className="text-2xl font-semibold text-text">롤 내전 팀 밸런서</h1>
          <p className="text-sm text-text-muted">
            참가자 10명의 Riot ID와 라인을 입력하면 균형 잡힌 두 팀으로 나눠드려요.
          </p>
        </header>

        <div className="w-input-row rounded-card border border-card-border bg-card">
          {fields.map((field, index) => (
            <PlayerInputRow
              key={field.id}
              index={index}
              isDuplicate={duplicateKeys.has(normalizeRiotId(watchedPlayers[index]?.riotId ?? ''))}
              externalError={externalRowErrors[index]}
              onStatusChange={(status) => handleRowStatusChange(index, status)}
            />
          ))}
        </div>

        {balanceMutation.isError && !hasRowFailures && (
          <p className="mt-4 w-input-row text-center text-sm text-error">
            {balanceMutation.error.message}
          </p>
        )}

        {balanceMutation.isPending && <ProgressOverlay riotIds={submittedRiotIds} />}

        <div className="fixed inset-x-0 bottom-0 border-t border-card-border bg-card">
          <div className="mx-auto flex max-w-page items-center gap-4 px-8 py-4">
            <LaneModeToggle
              value={laneMode}
              onChange={(mode) => methods.setValue('laneMode', mode)}
            />

            {strictWarning && <span className="text-sm text-error">{strictWarning}</span>}

            <span className="ml-auto text-sm text-text-muted">
              {filledCount}/{PLAYER_COUNT}명 입력됨
            </span>

            <Button type="submit" variant="primary" disabled={!canSubmit || balanceMutation.isPending}>
              {balanceMutation.isPending ? '분배 중...' : '팀 나누기'}
            </Button>
          </div>
        </div>
      </form>
    </FormProvider>
  );
}
