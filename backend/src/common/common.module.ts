import { Module } from '@nestjs/common';
import { CacheModule } from './cache/cache.module';

// riot/summoner/balance가 공통으로 쓰는 것들을 묶는 모듈. 필터/인터셉터는
// main.ts에서 전역으로 등록하므로 여기 provider로 넣지 않는다 (요청 스코프가 아니라 앱 전체 스코프이기 때문).
@Module({
  imports: [CacheModule],
  exports: [CacheModule],
})
export class CommonModule {}
