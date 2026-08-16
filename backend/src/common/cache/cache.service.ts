import { Inject, Injectable } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

// 다른 모듈은 이 서비스만 의존하고 cache-manager를 직접 import하지 않는다.
// 나중에 Redis로 바꿀 때 cache.module.ts의 스토어 설정만 바꾸면 되고,
// 이 서비스의 인터페이스와 호출부(summoner 등)는 그대로 둘 수 있다.
@Injectable()
export class CacheService {
  constructor(@Inject(CACHE_MANAGER) private readonly cache: Cache) {}

  async get<T>(key: string): Promise<T | undefined> {
    return this.cache.get<T>(key);
  }

  async set<T>(key: string, value: T, ttlMs?: number): Promise<void> {
    await this.cache.set(key, value, ttlMs);
  }

  async del(key: string): Promise<void> {
    await this.cache.del(key);
  }
}
