import axios from 'axios';

// 개발 환경: VITE_API_BASE_URL이 없으면 '/api'로 요청 → vite.config.ts의 프록시가
// http://localhost:3000으로 전달한다.
// 배포 환경: VITE_API_BASE_URL을 배포된 백엔드 절대 URL로 설정해서 직접 호출한다
// (.env.production 참고). 프론트에서 Riot API를 직접 호출하지 않고 항상 이 백엔드를 거친다.
export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
});
