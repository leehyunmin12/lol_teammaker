import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { RiotHttpService } from './riot-http.service';

jest.mock('axios');

const mockedAxios = axios as jest.Mocked<typeof axios>;

function createConfigService(): ConfigService<Record<string, unknown>, true> {
  const values: Record<string, string> = {
    RIOT_API_KEY: 'test-key',
    RIOT_PLATFORM: 'kr',
    RIOT_REGION: 'asia',
  };
  return { get: (key: string) => values[key] } as unknown as ConfigService<
    Record<string, unknown>,
    true
  >;
}

function axiosError(
  status: number,
  headers: Record<string, string> = {},
): unknown {
  return {
    isAxiosError: true,
    response: { status, headers },
    message: `Request failed with status code ${status}`,
  };
}

describe('RiotHttpService', () => {
  let mockClient: { get: jest.Mock };
  let setTimeoutSpy: jest.SpyInstance;

  beforeEach(() => {
    mockClient = { get: jest.fn() };
    mockedAxios.create.mockReturnValue(mockClient as never);
    mockedAxios.isAxiosError.mockImplementation((error: unknown) =>
      Boolean((error as { isAxiosError?: boolean })?.isAxiosError),
    );
    // 재시도 대기(sleep)가 테스트에서 실제로 몇 초씩 걸리지 않도록 setTimeout을 즉시 실행시킨다.
    setTimeoutSpy = jest
      .spyOn(global, 'setTimeout')
      .mockImplementation((cb: () => void) => {
        cb();
        return 0 as unknown as NodeJS.Timeout;
      });
  });

  afterEach(() => {
    setTimeoutSpy.mockRestore();
  });

  function createService(): RiotHttpService {
    return new RiotHttpService(createConfigService());
  }

  it('요청이 성공하면 데이터를 그대로 반환한다', async () => {
    mockClient.get.mockResolvedValue({ data: { puuid: 'abc' } });
    const service = createService();

    const result = await service.getContinental('/some/path');

    expect(result).toEqual({ puuid: 'abc' });
    expect(mockClient.get).toHaveBeenCalledTimes(1);
  });

  it('429는 Retry-After만큼 대기 후 재시도해서 성공하면 반환한다', async () => {
    mockClient.get
      .mockRejectedValueOnce(axiosError(429, { 'retry-after': '1' }))
      .mockResolvedValueOnce({ data: { puuid: 'abc' } });
    const service = createService();

    const result = await service.getPlatform('/some/path');

    expect(result).toEqual({ puuid: 'abc' });
    expect(mockClient.get).toHaveBeenCalledTimes(2);
  });

  it('429가 3회 재시도 후에도 계속되면 에러를 던진다', async () => {
    mockClient.get.mockRejectedValue(axiosError(429, { 'retry-after': '1' }));
    const service = createService();

    await expect(service.getPlatform('/some/path')).rejects.toMatchObject({
      response: { status: 429 },
    });
    expect(mockClient.get).toHaveBeenCalledTimes(4); // 최초 시도 + 재시도 3회
  });

  it('503은 지수 백오프로 재시도해서 성공하면 반환한다', async () => {
    mockClient.get
      .mockRejectedValueOnce(axiosError(503))
      .mockResolvedValueOnce({ data: { puuid: 'abc' } });
    const service = createService();

    const result = await service.getContinental('/some/path');

    expect(result).toEqual({ puuid: 'abc' });
    expect(mockClient.get).toHaveBeenCalledTimes(2);
  });

  it('404 등 재시도 대상이 아닌 에러는 즉시 던진다', async () => {
    mockClient.get.mockRejectedValue(axiosError(404));
    const service = createService();

    await expect(service.getPlatform('/some/path')).rejects.toMatchObject({
      response: { status: 404 },
    });
    expect(mockClient.get).toHaveBeenCalledTimes(1);
  });
});
