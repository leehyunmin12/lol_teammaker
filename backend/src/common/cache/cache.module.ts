import { Module } from '@nestjs/common';
import { CacheModule as NestCacheModule } from '@nestjs/cache-manager';
import { CacheService } from './cache.service';

// 지금은 register()만 호출해서 인메모리 스토어를 쓴다.
// Redis로 바꿀 때는 여기서 registerAsync + Keyv/Redis 스토어로 교체하면 되고,
// CacheService를 쓰는 다른 모듈들은 수정할 필요가 없다.
@Module({
  imports: [
    NestCacheModule.register({
      isGlobal: true,
      ttl: 5 * 60 * 1000, // 5분 (ms) — Riot 응답 캐싱 기본값, 모듈별로 override 가능
    }),
  ],
  providers: [CacheService],
  exports: [CacheService],
})
export class CacheModule {}
