import { Module } from '@nestjs/common';
import { RiotHttpService } from './riot-http.service';
import { RiotApiService } from './riot-api.service';
import { RiotController } from './riot.controller';
import { CommonModule } from '../common/common.module';

// Riot API 호출 전담 모듈. RiotHttpService는 내부 전용이라 export하지 않는다 —
// 다른 모듈이 이 모듈에 의존할 때는 반드시 RiotApiService(도메인 예외로 변환된 결과)만 쓰게 강제하기 위함.
@Module({
  imports: [CommonModule],
  controllers: [RiotController],
  providers: [RiotHttpService, RiotApiService],
  exports: [RiotApiService],
})
export class RiotModule {}
