import { InvalidRiotIdException } from '../riot/exceptions';

const GAME_NAME_MIN_LENGTH = 3;
const GAME_NAME_MAX_LENGTH = 16;
const TAG_LINE_MIN_LENGTH = 3;
const TAG_LINE_MAX_LENGTH = 5;

export interface ParsedRiotId {
  gameName: string;
  tagLine: string;
}

// "이름#KR1" 형태의 문자열을 Riot API가 요구하는 gameName/tagLine으로 쪼갠다.
// DI가 필요 없는 순수 로직이라 서비스가 아니라 정적 메서드로 둔다.
export class RiotIdParser {
  static parse(input: string): ParsedRiotId {
    const trimmed = input.trim();
    const parts = trimmed.split('#');

    if (parts.length !== 2) {
      throw new InvalidRiotIdException(trimmed, '');
    }

    const gameName = parts[0].trim();
    const tagLine = parts[1].trim().toUpperCase();

    if (
      gameName.length < GAME_NAME_MIN_LENGTH ||
      gameName.length > GAME_NAME_MAX_LENGTH ||
      tagLine.length < TAG_LINE_MIN_LENGTH ||
      tagLine.length > TAG_LINE_MAX_LENGTH
    ) {
      throw new InvalidRiotIdException(gameName, tagLine);
    }

    return { gameName, tagLine };
  }
}
