import { RiotIdParser } from './riot-id-parser';
import { InvalidRiotIdException } from '../riot/exceptions';

describe('RiotIdParser', () => {
  it('정상적인 Riot ID를 gameName/tagLine으로 분리한다', () => {
    expect(RiotIdParser.parse('Hide on bush#KR1')).toEqual({
      gameName: 'Hide on bush',
      tagLine: 'KR1',
    });
  });

  it('앞뒤 공백을 제거한다', () => {
    expect(RiotIdParser.parse('  Faker #KR1  ')).toEqual({
      gameName: 'Faker',
      tagLine: 'KR1',
    });
  });

  it('태그라인을 대문자로 정규화한다', () => {
    expect(RiotIdParser.parse('Faker#kr1')).toEqual({
      gameName: 'Faker',
      tagLine: 'KR1',
    });
  });

  it("'#'이 없으면 InvalidRiotIdException을 던진다", () => {
    expect(() => RiotIdParser.parse('Faker')).toThrow(InvalidRiotIdException);
  });

  it("'#'이 2개 이상이면 InvalidRiotIdException을 던진다", () => {
    expect(() => RiotIdParser.parse('Fa#ke#r')).toThrow(InvalidRiotIdException);
  });

  it('빈 문자열이면 InvalidRiotIdException을 던진다', () => {
    expect(() => RiotIdParser.parse('')).toThrow(InvalidRiotIdException);
  });

  it('공백만 있으면 InvalidRiotIdException을 던진다', () => {
    expect(() => RiotIdParser.parse('   ')).toThrow(InvalidRiotIdException);
  });

  it('gameName이 3자 미만이면 InvalidRiotIdException을 던진다', () => {
    expect(() => RiotIdParser.parse('ab#KR1')).toThrow(InvalidRiotIdException);
  });

  it('gameName이 16자를 초과하면 InvalidRiotIdException을 던진다', () => {
    expect(() => RiotIdParser.parse('a'.repeat(17) + '#KR1')).toThrow(
      InvalidRiotIdException,
    );
  });

  it('tagLine이 3자 미만이면 InvalidRiotIdException을 던진다', () => {
    expect(() => RiotIdParser.parse('Faker#K1')).toThrow(
      InvalidRiotIdException,
    );
  });

  it('tagLine이 5자를 초과하면 InvalidRiotIdException을 던진다', () => {
    expect(() => RiotIdParser.parse('Faker#KR12345')).toThrow(
      InvalidRiotIdException,
    );
  });
});
