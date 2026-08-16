# 롤 내전 팀 밸런서 — API 서버

Riot ID 10개를 받아 각자의 티어/라인 정보를 조회하고, 균형 잡힌 5:5 두 팀으로 나눠주는 REST API.

> 현재는 프로젝트 스캐폴딩 단계입니다. 모듈 구조/공통 타입/에러 응답 형식/환경설정만 잡혀 있고,
> Riot API 실제 호출 및 팀 분배 알고리즘은 아직 구현되어 있지 않습니다 (각 서비스 파일의 TODO 참고).

## 기술 스택

- NestJS + TypeScript (strict 모드)
- pnpm
- @nestjs/config + zod (환경변수 검증)
- @nestjs/axios (Riot API 호출)
- @nestjs/cache-manager (인메모리 캐시, Redis로 교체 가능하도록 `CacheService`로 추상화)
- class-validator / class-transformer (전역 ValidationPipe, whitelist: true)
- @nestjs/swagger (`/docs`)
- ESLint + Prettier, Jest

## 모듈 구조

```
src/
  riot/       Riot API 호출 전담 (Account-v1 continental / Summoner·League·Match platform 라우팅 분기, rate limit 큐, 재시도)
  summoner/   Riot ID → 통합 프로필(티어, 라인, 점수) 가공
  balance/    점수 환산 + 팀 분배 알고리즘
  common/
    types/        Tier, Division, Lane, SummonerProfile, TeamResult, ApiResponse
    config/        zod 기반 환경변수 스키마
    filters/       전역 예외 필터 (Riot API 에러 → 내부 에러 코드 매핑)
    interceptors/  전역 응답 변환 인터셉터
    cache/         CacheService (인메모리, 추후 Redis 교체용 추상화 지점)
```

## 실행 방법

### 1. 의존성 설치

```bash
pnpm install
```

### 2. 환경변수 설정

`.env.example`을 복사해서 `.env`를 만들고 `RIOT_API_KEY`를 채워 넣습니다.

```bash
cp .env.example .env
```

| 변수 | 설명 | 기본값 |
|---|---|---|
| `RIOT_API_KEY` | Riot Developer Portal에서 발급받은 API 키 (필수) | - |
| `RIOT_PLATFORM` | Summoner/League 등 platform 라우팅에 쓰는 값 | `kr` |
| `RIOT_REGION` | Account-v1 등 continental 라우팅에 쓰는 값 | `asia` |
| `PORT` | API 서버 포트 | `3000` |

필수 환경변수가 없으면 zod 검증에 걸려 앱 부팅 시점에 바로 에러가 납니다.

### 3. 개발 서버 실행

```bash
pnpm start:dev
```

- API: http://localhost:3000
- Swagger 문서: http://localhost:3000/docs
- 개발 환경(`NODE_ENV != production`)에서는 프론트엔드(React/Vite, `localhost:5173`)의 CORS 요청을 허용합니다.

### 4. 빌드 / 테스트

```bash
pnpm build
pnpm lint
pnpm test
pnpm test:e2e
```

## Riot API 키 발급 방법

1. https://developer.riotgames.com 에 라이엇 계정으로 로그인합니다.
2. 로그인 후 대시보드에 표시되는 **Development API Key**(Personal API Key)를 복사합니다.
   - 이 키는 **24시간마다 만료**되므로, 만료되면 포털에 다시 로그인해서 재발급받아 `.env`의 `RIOT_API_KEY`를 교체해야 합니다.
   - 실제 서비스로 운영하려면 별도로 Production/Personal Application Key를 신청해야 합니다.
3. API 키는 절대 클라이언트(프론트엔드)로 내려보내지 않습니다. 모든 Riot API 호출은 `riot` 모듈을 통해 서버에서만 이루어집니다.

## 응답 형식

성공/실패 모두 아래 형태로 통일됩니다 (전역 인터셉터/예외 필터가 처리).

```jsonc
// 성공
{ "success": true, "data": { /* ... */ } }

// 실패
{ "success": false, "error": { "code": "RIOT_RATE_LIMITED", "message": "..." } }
```

