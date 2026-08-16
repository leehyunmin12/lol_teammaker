import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { BalanceRequestDto } from './balance-request.dto';
import { Lane } from '../../common/types';
import { LaneMode } from '../lane-mode.enum';

function buildPlayers(count: number): { riotId: string; lane: Lane }[] {
  return Array.from({ length: count }, (_, i) => ({
    riotId: `Player${i}#KR1`,
    lane: Lane.TOP,
  }));
}

describe('BalanceRequestDto', () => {
  it('정확히 10명이면 통과한다', async () => {
    const dto = plainToInstance(BalanceRequestDto, {
      players: buildPlayers(10),
    });

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
  });

  it('9명이면 거부한다', async () => {
    const dto = plainToInstance(BalanceRequestDto, {
      players: buildPlayers(9),
    });

    const errors = await validate(dto);

    expect(errors.length).toBeGreaterThan(0);
  });

  it('11명이면 거부한다', async () => {
    const dto = plainToInstance(BalanceRequestDto, {
      players: buildPlayers(11),
    });

    const errors = await validate(dto);

    expect(errors.length).toBeGreaterThan(0);
  });

  it('riotId가 중복되면 거부한다', async () => {
    const players = buildPlayers(10);
    players[1] = { ...players[1], riotId: players[0].riotId };
    const dto = plainToInstance(BalanceRequestDto, { players });

    const errors = await validate(dto);

    expect(errors.length).toBeGreaterThan(0);
  });

  it('대소문자만 다른 riotId도 중복으로 거부한다', async () => {
    const players = buildPlayers(10);
    players[1] = { ...players[1], riotId: players[0].riotId.toUpperCase() };
    const dto = plainToInstance(BalanceRequestDto, { players });

    const errors = await validate(dto);

    expect(errors.length).toBeGreaterThan(0);
  });

  it('lane 값이 Lane enum이 아니면 거부한다', async () => {
    const players = buildPlayers(10).map((p, i) =>
      i === 0 ? { ...p, lane: 'MIDDLE' } : p,
    );
    const dto = plainToInstance(BalanceRequestDto, { players });

    const errors = await validate(dto);

    expect(errors.length).toBeGreaterThan(0);
  });

  it('laneMode를 생략하면 통과한다 (기본값은 서비스 레이어에서 FLEXIBLE로 처리)', async () => {
    const dto = plainToInstance(BalanceRequestDto, {
      players: buildPlayers(10),
    });

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
    expect(dto.laneMode).toBeUndefined();
  });

  it('laneMode가 STRICT/FLEXIBLE 외의 값이면 거부한다', async () => {
    const dto = plainToInstance(BalanceRequestDto, {
      players: buildPlayers(10),
      laneMode: 'AGGRESSIVE',
    });

    const errors = await validate(dto);

    expect(errors.length).toBeGreaterThan(0);
  });

  it('laneMode를 명시적으로 지정할 수 있다', async () => {
    const dto = plainToInstance(BalanceRequestDto, {
      players: buildPlayers(10),
      laneMode: LaneMode.STRICT,
    });

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
  });
});
