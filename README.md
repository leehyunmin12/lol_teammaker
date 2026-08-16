# 롤 내전 팀 밸런서

리그 오브 레전드 5대5 내전에서 참가자 10명의 티어를 기준으로 균형 잡힌 두 팀을 자동으로 나눠주는 웹 서비스입니다.

Riot ID와 라인을 입력하면 솔로랭크 티어를 조회해 점수로 환산하고, 가능한 모든 조합을 탐색해 점수 차이가 가장 적은 팀 구성을 보여줍니다.

## 기술 스택

**백엔드**

| 항목 | 사용 기술 |
|---|---|
| 프레임워크 | NestJS |
| 언어 | TypeScript (strict) |
| HTTP 클라이언트 | axios (`@nestjs/axios`) |
| 캐싱 | `@nestjs/cache-manager` (인메모리) |
| 검증 | class-validator, class-transformer |
| 문서화 | Swagger (`@nestjs/swagger`) |
| 테스트 | Jest |

**프론트엔드**

| 항목 | 사용 기술 |
|---|---|
| 빌드 도구 | Vite |
| 프레임워크 | React 18 |
| 언어 | TypeScript (strict) |
| 스타일 | Tailwind CSS |
| 서버 상태 | TanStack Query |
| 폼 | react-hook-form + zod |
| 폰트 | Pretendard |

패키지 매니저는 양쪽 모두 pnpm을 사용합니다.

## 시작하기

### 요구사항

- Node.js 20 이상
- pnpm 9 이상
- Riot Games API 키

### Riot API 키 발급

1. [Riot Developer Portal](https://developer.riotgames.com/)에 라이엇 계정으로 로그인
2. 메인 화면의 **Development API Key** 복사

개발용 키는 발급 후 **24시간 뒤 만료**되므로 만료될 때마다 다시 복사해 `.env`를 갱신해야 합니다. 상시 운영이 필요하면 포털에서 Personal 또는 Production Key를 별도로 신청해야 합니다.

### 실행

**백엔드**

```bash
cd backend
pnpm install

cp .env.example .env
# .env 파일을 열어 RIOT_API_KEY 입력

pnpm start:dev
```

`http://localhost:3000` 에서 서버가 뜨고, `http://localhost:3000/docs` 에서 Swagger 문서를 볼 수 있습니다.

**프론트엔드**

```bash
cd frontend
pnpm install
pnpm dev
```

`http://localhost:5173` 에서 열립니다. Vite proxy가 `/api` 요청을 백엔드로 넘기므로 백엔드를 먼저 띄워야 합니다.

백엔드 없이 화면만 확인하려면 개발용 더미 데이터 토글을 켜면 됩니다.

### 환경 변수

`backend/.env`

| 변수 | 설명 | 기본값 |
|---|---|---|
| `RIOT_API_KEY` | Riot Developer Portal에서 발급받은 키 | (필수) |
| `RIOT_PLATFORM` | 게임 서버 라우팅 값 | `kr` |
| `RIOT_REGION` | 계정 API 대륙 라우팅 값 | `asia` |
| `PORT` | 서버 포트 | `3000` |

`RIOT_PLATFORM`과 `RIOT_REGION`이 나뉘어 있는 이유는 아래 [Riot API 라우팅](#riot-api-라우팅) 참고.

프론트엔드는 별도 환경 변수가 없습니다. **API 키는 절대 프론트엔드에 두지 마세요.** 모든 Riot API 호출은 백엔드를 거칩니다.

## 화면 구성

데스크톱 전용으로, 최소 너비 1280px 기준 고정 레이아웃입니다. 단일 페이지에서 세 단계로 전환됩니다.

**1단계 — 참가자 입력**

10개의 입력 행에 Riot ID와 라인을 입력합니다. 입력 필드에서 포커스가 빠지면 즉시 조회해 티어 뱃지를 보여주고, 잘못된 ID는 그 자리에서 표시합니다. 하단 바에서 라인 모드를 고르고 10명이 모두 채워지면 팀 나누기 버튼이 활성화됩니다.

**2단계 — 조회 중**

입력 화면 위에 오버레이가 뜨고 진행률과 조회 완료된 참가자 목록을 보여줍니다. 일부 참가자 조회에 실패하면 오버레이가 닫히고 해당 행만 오류 상태로 바뀝니다.

**3단계 — 결과**

블루팀과 레드팀을 좌우로 배치하고, 각 팀을 라인 순서대로 정렬해 보여줍니다. 가운데에 점수 차이와 예상 승률이 표시됩니다. "다른 조합 보기"로 차순위 조합 두 개를 순환해 볼 수 있습니다.

### 디자인 토큰

다크 테마 고정입니다.

| 용도 | 값 |
|---|---|
| 페이지 배경 | `#0B0E14` |
| 카드 배경 | `#151A23` |
| 카드 테두리 | `#232A36` |
| 입력 필드 배경 | `#1B212B` |
| 기본 텍스트 | `#E6E8EC` |
| 보조 텍스트 | `#8B93A1` |
| 블루팀 강조 | `#4A7DBF` |
| 레드팀 강조 | `#C0564B` |
| 에러 | `#E05252` |

티어 색상 9종과 언랭 색상은 Tailwind 커스텀 컬러로 등록되어 있습니다. 티어 뱃지는 저작권과 로딩 문제를 피하기 위해 이미지 대신 CSS 색상과 텍스트로 구현했습니다.

## API

모든 응답은 아래 형태로 통일되어 있습니다.

```json
{
  "success": true,
  "data": { },
  "error": null
}
```

### `GET /summoner`

Riot ID 하나를 조회합니다. 프론트에서 입력 필드 검증 및 티어 미리보기 용도로 사용합니다.

| 쿼리 | 타입 | 설명 |
|---|---|---|
| `riotId` | string | `이름#태그` 형식 (URL 인코딩 필요) |

```bash
curl "http://localhost:3000/summoner?riotId=Hide%20on%20bush%23KR1"
```

```json
{
  "success": true,
  "data": {
    "puuid": "abc123...",
    "gameName": "Hide on bush",
    "tagLine": "KR1",
    "profileIconId": 6,
    "tier": "CHALLENGER",
    "division": null,
    "lp": 1204,
    "wins": 312,
    "losses": 240,
    "score": 4004,
    "isUnranked": false
  },
  "error": null
}
```

언랭 유저는 오류가 아니라 정상 응답으로 처리됩니다. `isUnranked`가 `true`가 되고 `score`에 실버 IV 상당 점수인 `800`이 들어갑니다.

### `POST /balance`

참가자 10명을 받아 팀을 나눕니다.

```json
{
  "players": [
    { "riotId": "Faker#KR1", "lane": "MID" },
    { "riotId": "Zeus#KR1", "lane": "TOP" }
  ],
  "laneMode": "STRICT"
}
```

| 필드 | 타입 | 설명 |
|---|---|---|
| `players` | array | 정확히 10개. Riot ID 중복 불가 |
| `players[].lane` | enum | `TOP` `JUNGLE` `MID` `ADC` `SUPPORT` |
| `laneMode` | enum | `STRICT` 또는 `FLEXIBLE` (기본 `FLEXIBLE`) |

`STRICT`는 각 팀에 5개 라인이 하나씩 배정되는 조합만 채택합니다. `FLEXIBLE`은 라인을 무시하고 점수만으로 나눕니다.

점수 차이가 적은 순서로 상위 3개 조합을 반환합니다.

```json
{
  "success": true,
  "data": [
    {
      "blue": [ /* SummonerProfile × 5 */ ],
      "red": [ /* SummonerProfile × 5 */ ],
      "blueScore": 7250,
      "redScore": 7222,
      "scoreDiff": 28,
      "winRate": { "blue": 51.0, "red": 49.0 }
    }
  ],
  "error": null
}
```

조회에 실패한 참가자가 있으면 `422`와 함께 실패 목록을 반환합니다. 프론트에서 해당 행만 다시 입력받는 용도입니다.

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "SUMMONER_LOOKUP_FAILED",
    "message": "일부 참가자를 조회하지 못했습니다.",
    "failed": [
      { "riotId": "없는사람#KR1", "reason": "SUMMONER_NOT_FOUND" }
    ]
  }
}
```

### 에러 코드

| 코드 | HTTP | 설명 |
|---|---|---|
| `INVALID_RIOT_ID` | 400 | Riot ID 형식 오류 |
| `RIOT_API_KEY_INVALID` | 401 | API 키 만료 또는 무효 |
| `SUMMONER_NOT_FOUND` | 404 | 존재하지 않는 소환사 |
| `SUMMONER_LOOKUP_FAILED` | 422 | 일부 참가자 조회 실패 |
| `NO_VALID_COMPOSITION` | 422 | STRICT 모드에서 라인 구성 불가 |
| `RATE_LIMIT_EXCEEDED` | 429 | 재시도 후에도 호출 제한 초과 |
| `RIOT_API_UNAVAILABLE` | 503 | Riot 서버 응답 없음 |

## 프로젝트 구조

```
backend/
└── src/
    ├── riot/          Riot API 호출 전담 (라우팅 분기, 큐, 재시도)
    ├── summoner/      Riot 응답 → SummonerProfile 가공, 점수 환산
    ├── balance/       팀 분배 알고리즘
    ├── common/        공통 타입, 예외 필터, 인터셉터
    └── main.ts

frontend/
└── src/
    ├── components/    TierBadge, LaneIcon, Button, TeamCard 등
    ├── features/      화면 단위 컴포넌트
    ├── api/           백엔드 호출 레이어
    ├── types/         백엔드 응답 타입
    └── main.tsx
```

## 동작 방식

### Riot API 라우팅

Riot API는 두 가지 라우팅 체계를 사용하며, 이 둘을 혼동하는 것이 가장 흔한 실수입니다.

| 라우팅 | 호스트 | 사용하는 API |
|---|---|---|
| Continental | `asia.api.riotgames.com` | Account-v1 |
| Platform | `kr.api.riotgames.com` | Summoner-v4, League-v4 |

계정 시스템은 대륙 단위로 통합되어 있고, 게임 데이터는 서버(한국, 북미 등) 단위로 나뉘어 있기 때문입니다. `riot` 모듈에서 axios 인스턴스를 두 개로 분리해 관리합니다.

### 조회 흐름

```
Riot ID (이름#태그)
   ↓ Account-v1
PUUID
   ↓ Summoner-v4 / League-v4
티어 · 디비전 · LP
   ↓ TierScoreService
실력 점수
```

라인 정보는 API로 조회하지 않고 사용자 입력값을 그대로 사용합니다. Match-v5로 최근 전적을 분석해 주 라인을 추정하는 방식도 가능하지만, 참가자 1명당 20회 이상의 추가 호출이 필요해 개발용 키의 호출 제한을 초과합니다. 내전에서는 참가자가 라인을 직접 정하는 경우가 대부분이라 실용성도 떨어집니다.

### 점수 환산

`IRON IV`를 0점으로 두고 다음 규칙으로 환산합니다.

- 티어 하나당 400점 (`IRON` → `BRONZE` → ... → `DIAMOND`)
- 디비전 하나당 100점 (`IV` → `III` → `II` → `I`)
- 여기에 현재 LP를 그대로 더함

예시: `GOLD II 50LP` = (3 × 400) + (2 × 100) + 50 = **1450**

`MASTER` 이상은 디비전이 없고 LP가 계속 누적되므로, 공통 기준선 2800에 LP를 더합니다. 언랭 유저는 실버 IV 상당인 800점을 부여합니다.

환산 상수는 `summoner/constants` 에 분리되어 있어 밸런싱 튜닝 시 이 파일만 수정하면 됩니다. 프론트엔드는 이 점수를 별도 변환 없이 그대로 표시하므로, 스케일을 바꾸면 화면에도 그대로 반영됩니다.

### 팀 분배

10명을 5:5로 나누는 경우의 수는 `C(10,5) / 2 = 126`가지입니다. 탐색 공간이 작아 근사 알고리즘 없이 완전탐색으로 최적해를 구합니다.

비트마스크로 `0`부터 `1023`까지 순회하며 비트가 5개인 값만 처리하고, 0번 플레이어가 항상 블루팀에 속하는 경우만 채택해 좌우가 뒤집힌 중복 조합을 제거합니다.

승률은 두 팀의 점수 차이를 로지스틱 함수로 변환해 계산합니다.

```
winRate_blue = 1 / (1 + 10^(-(blueScore - redScore) / 800))
```

분모의 `800`은 점수 차이가 승률에 미치는 민감도를 결정하는 상수로, 별도 파일에 분리되어 있습니다.

### 호출 제한 대응

개발용 API 키는 초당 20건, 2분당 100건으로 제한됩니다. 10명 조회 시 최대 20회 호출이 발생하므로 다음 방식으로 대응합니다.

- `p-queue`로 동시 실행 수를 제한하고 초당 15건으로 여유를 둠
- `429` 응답 시 `Retry-After` 헤더만큼 대기 후 최대 3회 재시도
- `503` `504`는 지수 백오프로 재시도

**캐시 TTL**

| 대상 | TTL | 근거 |
|---|---|---|
| PUUID | 24시간 | 계정이 유지되는 한 변하지 않음 |
| 소환사 프로필 | 6시간 | 아이콘, 레벨은 자주 바뀌지 않음 |
| 티어 정보 | 30분 | 랭크 게임 직후를 제외하면 변동 없음 |

프론트엔드도 TanStack Query로 Riot ID별 조회 결과를 캐싱해, 같은 ID를 다시 입력해도 재요청하지 않습니다.

멤버가 고정된 내전에서는 두 번째 실행부터 대부분 캐시에 적중해 호출량이 거의 발생하지 않습니다.

## 테스트

```bash
cd backend
pnpm test              # 전체
pnpm test:watch        # 변경 감지
pnpm test:cov          # 커버리지
```

밸런싱 로직은 결과가 그럴듯해 보여도 조용히 틀릴 수 있어 다음 항목을 중점적으로 검증합니다.

- `tierToScore` 각 티어 경계값
- 조합 개수가 정확히 126개이고 좌우 뒤집힌 중복이 없는지
- 전원 동일 점수일 때 `scoreDiff`가 0인지
- 챌린저 1명 + 아이언 9명 같은 극단적 케이스에서 예외 없이 동작하는지
- `STRICT` 모드에서 양 팀 라인이 겹치지 않는지
- 라인 구성이 불가능할 때 `NoValidCompositionException`이 발생하는지
- `winRate` 두 값의 합이 항상 100인지

## 알려진 제약

- 솔로랭크 티어만 반영합니다. 자유랭크나 칼바람 전적은 사용하지 않습니다.
- 최근 폼(연승/연패)이나 챔피언 숙련도는 점수에 반영하지 않습니다. 변수를 늘릴수록 결과에 대한 납득도가 떨어지기 때문입니다.
- 모바일 대응이 되어 있지 않습니다. 데스크톱 단일 레이아웃으로만 구현되어 있으며, 레이아웃 값을 Tailwind 토큰으로 분리해두어 추후 반응형을 얹을 수 있습니다.
- 캐시가 인메모리라 서버를 재시작하면 초기화됩니다. `cache` 추상화 계층이 있어 Redis로 교체 가능합니다.
- 한국 서버(`kr`) 기준으로 설정되어 있습니다. 다른 서버는 환경 변수로 변경할 수 있으나 검증하지 않았습니다.

## 라이선스

이 프로젝트는 Riot Games의 승인을 받거나 후원받지 않았으며, Riot Games 및 관련 자산을 공식적으로 대표하지 않습니다.
