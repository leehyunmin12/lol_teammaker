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

  // 프론트(React/Vite)는 개발 중 localhost:5173에서 뜨므로 개발 환경에서만 열어준다.
  if (configService.get('NODE_ENV') !== 'production') {
    app.enableCors({ origin: 'http://localhost:5173' });
  }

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
