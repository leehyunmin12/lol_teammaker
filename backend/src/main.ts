import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // DTO에 정의되지 않은 필드는 자동으로 제거
      transform: true,
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new TransformInterceptor());

  // CORS_ORIGIN(쉼표로 여러 도메인 구분)을 읽어서 배포 도메인을 허용한다.
  // 비워두면 아래 기본값(로컬 dev + Vercel 프론트)을 쓴다 — Railway에 CORS_ORIGIN을
  // 따로 설정하지 않아도 지금 배포된 프론트가 막히지 않도록 하기 위함.
  // 프론트 도메인이 바뀌면 Railway의 CORS_ORIGIN 환경변수로 덮어쓰면 된다(코드 재배포 불필요).
  const DEFAULT_CORS_ORIGINS = [
    'http://localhost:5173',
    'https://lol-teammaker.vercel.app',
  ];
  const corsOrigin = configService.get<string>('CORS_ORIGIN');
  const allowedOrigins = corsOrigin
    ? corsOrigin
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean)
    : DEFAULT_CORS_ORIGINS;
  app.enableCors({ origin: allowedOrigins });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('롤 내전 팀 밸런서 API')
    .setDescription('Riot ID 10개를 받아 균형 잡힌 5:5 팀으로 나눠주는 API')
    .setVersion('0.1')
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document);

  const port = configService.get<number>('PORT') ?? 3000;
  await app.listen(port, '0.0.0.0');
}
void bootstrap();
