import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import PQueue from 'p-queue';
import { getContinentalBaseUrl, getPlatformBaseUrl } from './riot-routing';

const MAX_RETRIES = 3;

// riot 모듈 내부에서만 쓰는 저수준 HTTP 클라이언트. API 키 주입, 레이트리밋, 재시도를 전담하고
// Riot 응답을 도메인 예외로 바꾸는 건 RiotApiService의 책임이라 여기선 axios 에러를 그대로 던진다.
@Injectable()
export class RiotHttpService {
  private readonly logger = new Logger(RiotHttpService.name);
  private readonly continentalClient: AxiosInstance;
  private readonly platformClient: AxiosInstance;

  // Riot 개발자 API 기본 rate limit(20req/1s, 100req/2min)보다 여유 있게 잡아서
  // 10명을 동시에 조회해도 429를 최대한 피하도록 한다.
  private readonly queue = new PQueue({
    concurrency: 5,
    intervalCap: 15,
    interval: 1000,
  });

  constructor(
    private readonly configService: ConfigService<
      Record<string, unknown>,
      true
    >,
  ) {
    const apiKey = this.configService.get<string>('RIOT_API_KEY');
    const headers = { 'X-Riot-Token': apiKey };

    this.continentalClient = axios.create({
      baseURL: getContinentalBaseUrl(configService),
      headers,
    });
    this.platformClient = axios.create({
      baseURL: getPlatformBaseUrl(configService),
      headers,
    });
  }

  getContinental<T>(path: string): Promise<T> {
    return this.queue.add(() =>
      this.requestWithRetry<T>(this.continentalClient, path),
    );
  }

  getPlatform<T>(path: string): Promise<T> {
    return this.queue.add(() =>
      this.requestWithRetry<T>(this.platformClient, path),
    );
  }

  private async requestWithRetry<T>(
    client: AxiosInstance,
    path: string,
    attempt = 0,
  ): Promise<T> {
    try {
      const response = await client.get<T>(path);
      return response.data;
    } catch (error) {
      if (!axios.isAxiosError(error)) {
        throw error;
      }

      const status = error.response?.status;

      if (status === 429 && attempt < MAX_RETRIES) {
        const retryAfterSeconds =
          Number(error.response?.headers['retry-after']) || 1;
        this.logger.warn(
          `Riot API 429 (rate limited) on ${path} — ${retryAfterSeconds}초 대기 후 재시도 (${attempt + 1}/${MAX_RETRIES})`,
        );
        await this.sleep(retryAfterSeconds * 1000);
        return this.requestWithRetry<T>(client, path, attempt + 1);
      }

      if ((status === 503 || status === 504) && attempt < MAX_RETRIES) {
        const backoffMs = 2 ** attempt * 500;
        this.logger.warn(
          `Riot API ${status} on ${path} — ${backoffMs}ms 후 재시도 (${attempt + 1}/${MAX_RETRIES})`,
        );
        await this.sleep(backoffMs);
        return this.requestWithRetry<T>(client, path, attempt + 1);
      }

      throw error;
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
