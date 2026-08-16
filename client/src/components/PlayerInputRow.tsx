import { useEffect, useId, useState, type FocusEvent } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { TierBadge } from '@/components/common/TierBadge';
import { LANE_ORDER, LANE_LABEL_KO } from '@/constants/lane';
import { isValidRiotIdFormat } from '@/schemas/playerForm';
import type { PlayerFormValues } from '@/schemas/playerForm';
import { useSummonerLookup } from '@/hooks/useSummonerLookup';
import { cn } from '@/utils/cn';

export type RowStatus = 'idle' | 'validating' | 'valid' | 'format-error' | 'duplicate' | 'fetch-error';

// POST /balance가 422로 특정 Riot ID 조회 실패를 알려줄 때, 해당 값이 아직도
// 입력 필드에 남아있는 동안만 에러를 표시하기 위해 제출 당시 값을 함께 들고 있는다.
export interface ExternalRowError {
  value: string;
  reason: string;
}

interface PlayerInputRowProps {
  index: number;
  isDuplicate: boolean;
  externalError?: ExternalRowError;
  onStatusChange?: (status: RowStatus) => void;
}

export function PlayerInputRow({ index, isDuplicate, externalError, onStatusChange }: PlayerInputRowProps) {
  const { register, control } = useFormContext<PlayerFormValues>();
  const riotIdInputId = useId();
  const laneSelectId = useId();
  const statusMessageId = useId();

  const riotIdValue = useWatch({ control, name: `players.${index}.riotId` }) ?? '';

  const [touched, setTouched] = useState(false);
  const [formatError, setFormatError] = useState(false);
  const [lastCheckedValue, setLastCheckedValue] = useState('');

  const { lookup, clear, isFetching, isSuccess, isError, error, data } = useSummonerLookup();

  const { onBlur: rhfOnBlur, ...riotIdField } = register(`players.${index}.riotId`);

  const trimmedValue = riotIdValue.trim();
  const isStale = trimmedValue !== lastCheckedValue;

  function handleBlur(e: FocusEvent<HTMLInputElement>) {
    rhfOnBlur(e);
    setTouched(true);
    const trimmed = e.target.value.trim();

    if (!trimmed) {
      setFormatError(false);
      setLastCheckedValue('');
      clear();
      return;
    }

    if (!isValidRiotIdFormat(trimmed)) {
      setFormatError(true);
      setLastCheckedValue(trimmed);
      clear();
      return;
    }

    setFormatError(false);
    setLastCheckedValue(trimmed);
    lookup(trimmed);
  }

  const isExternalErrorActive = !!externalError && trimmedValue === externalError.value;

  const status: RowStatus = isExternalErrorActive
    ? 'fetch-error'
    : !touched || !trimmedValue
      ? 'idle'
      : isDuplicate
        ? 'duplicate'
        : isStale
          ? 'idle'
          : formatError
            ? 'format-error'
            : isFetching
              ? 'validating'
              : isSuccess
                ? 'valid'
                : isError
                  ? 'fetch-error'
                  : 'idle';

  const fetchErrorMessage = isExternalErrorActive
    ? externalError.reason
    : error?.message || '존재하지 않는 Riot ID';

  const hasError = status === 'duplicate' || status === 'format-error' || status === 'fetch-error';

  useEffect(() => {
    onStatusChange?.(status);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  return (
    <div className="flex h-input-row w-input-row items-center gap-3 border-b border-card-border">
      <span className="w-6 shrink-0 text-center text-sm text-text-muted">{index + 1}</span>

      <div className="flex-1">
        <label htmlFor={riotIdInputId} className="sr-only">
          참가자 {index + 1} Riot ID
        </label>
        <input
          id={riotIdInputId}
          type="text"
          placeholder="이름#태그"
          className={cn(
            'h-10 w-full rounded-field border bg-field px-3 text-sm text-text placeholder:text-text-muted focus:outline-none focus:ring-1',
            hasError
              ? 'border-error focus:ring-error'
              : 'border-card-border focus:ring-team-blue',
          )}
          aria-invalid={hasError}
          aria-describedby={hasError ? statusMessageId : undefined}
          {...riotIdField}
          onBlur={handleBlur}
        />
      </div>

      <div className="w-28 shrink-0">
        <label htmlFor={laneSelectId} className="sr-only">
          참가자 {index + 1} 라인
        </label>
        <select
          id={laneSelectId}
          className="h-10 w-full rounded-field border border-card-border bg-field px-2 text-sm text-text focus:outline-none focus:ring-1 focus:ring-team-blue"
          {...register(`players.${index}.lane`)}
        >
          {LANE_ORDER.map((lane) => (
            <option key={lane} value={lane}>
              {LANE_LABEL_KO[lane]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex w-44 shrink-0 items-center gap-2 text-sm">
        {status === 'validating' && (
          <>
            <span
              aria-hidden="true"
              className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-text-muted border-t-transparent"
            />
            <span className="text-text-muted">조회 중</span>
          </>
        )}

        {status === 'valid' && data && (
          <div className="flex items-center gap-2">
            <TierBadge tier={data.tier} division={data.division} isUnranked={data.isUnranked} />
            <span className="text-text-muted">{data.score.toLocaleString()}점</span>
          </div>
        )}

        {status === 'duplicate' && (
          <span id={statusMessageId} className="text-error">
            중복된 Riot ID입니다
          </span>
        )}

        {status === 'format-error' && (
          <span id={statusMessageId} className="text-error">
            올바른 형식이 아니에요 (예: 이름#태그)
          </span>
        )}

        {status === 'fetch-error' && (
          <span id={statusMessageId} className="text-error">
            {fetchErrorMessage}
          </span>
        )}
      </div>
    </div>
  );
}
