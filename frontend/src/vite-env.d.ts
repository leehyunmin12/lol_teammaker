/// <reference types="vite/client" />

interface ImportMetaEnv {
  // 배포된 백엔드의 절대 URL. 없으면 http.ts가 '/api'(dev 프록시)로 폴백한다.
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
