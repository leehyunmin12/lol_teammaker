import { z } from 'zod';

// ConfigModule.forRoot({ validate })에 연결해서, 앱이 뜨는 시점에 필수 env가
// 없으면 바로 죽게 만든다 (런타임 중간에 RIOT_API_KEY undefined로 실패하는 것 방지).
const envSchema = z.object({
  RIOT_API_KEY: z
    .string()
    .min(1, 'RIOT_API_KEY는 필수입니다 (Riot Developer Portal에서 발급)'),
  RIOT_PLATFORM: z.string().default('kr'),
  RIOT_REGION: z.string().default('asia'),
  PORT: z.coerce.number().int().positive().default(3000),
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  // 쉼표로 여러 도메인 지정 가능 (예: "https://a.com,https://b.com"). 없으면 개발용 기본값으로 폴백.
  CORS_ORIGIN: z.string().optional(),
});

export type EnvConfig = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): EnvConfig {
  const result = envSchema.safeParse(config);
  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `- ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`환경변수 검증 실패:\n${issues}`);
  }
  return result.data;
}
