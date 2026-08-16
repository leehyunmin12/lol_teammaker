import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { RiotModule } from './riot/riot.module';
import { SummonerModule } from './summoner/summoner.module';
import { BalanceModule } from './balance/balance.module';
import { CommonModule } from './common/common.module';
import { validateEnv } from './common/config/env.schema';

@Module({
  imports: [
    // isGlobal: true라서 다른 모듈에서 ConfigModule을 다시 import할 필요 없음.
    // validate에 zod 스키마를 연결해서 필수 env 누락 시 부팅 시점에 바로 에러를 낸다.
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    CommonModule,
    RiotModule,
    SummonerModule,
    BalanceModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
