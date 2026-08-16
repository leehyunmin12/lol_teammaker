import { z } from 'zod';

// 백엔드 summoner/riot-id-parser.ts 의 RiotIdParser.parse()와 동일한 규칙.
// 서버에 요청을 보내기 전에 형식 오류를 즉시 잡아내기 위한 클라이언트 측 사전 검증.
const GAME_NAME_MIN_LENGTH = 3;
const GAME_NAME_MAX_LENGTH = 16;
const TAG_LINE_MIN_LENGTH = 3;
const TAG_LINE_MAX_LENGTH = 5;

export function isValidRiotIdFormat(value: string): boolean {
  const parts = value.trim().split('#');
  if (parts.length !== 2) return false;
  const [gameName, tagLine] = parts.map((part) => part.trim());
  return (
    gameName.length >= GAME_NAME_MIN_LENGTH &&
    gameName.length <= GAME_NAME_MAX_LENGTH &&
    tagLine.length >= TAG_LINE_MIN_LENGTH &&
    tagLine.length <= TAG_LINE_MAX_LENGTH
  );
}

// 중복 입력 판정용 정규화 키. tagLine은 백엔드도 대문자로 변환해서 비교하므로 동일하게 맞춘다.
export function normalizeRiotId(value: string): string {
  const parts = value.trim().split('#');
  if (parts.length !== 2) return value.trim().toLowerCase();
  const [gameName, tagLine] = parts;
  return `${gameName.trim().toLowerCase()}#${tagLine.trim().toUpperCase()}`;
}

export const riotIdSchema = z
  .string()
  .trim()
  .min(1, 'Riot ID를 입력해주세요')
  .refine(isValidRiotIdFormat, '올바른 형식이 아니에요 (예: 이름#태그)');

export const laneSchema = z.enum(['TOP', 'JUNGLE', 'MID', 'ADC', 'SUPPORT']);

export const laneModeSchema = z.enum(['STRICT', 'FLEXIBLE']);

export const playerEntrySchema = z.object({
  riotId: z.string(),
  lane: laneSchema,
});

export const playerFormSchema = z.object({
  players: z.array(playerEntrySchema).length(10),
  laneMode: laneModeSchema,
});

export type PlayerFormValues = z.infer<typeof playerFormSchema>;
export type PlayerEntry = z.infer<typeof playerEntrySchema>;
