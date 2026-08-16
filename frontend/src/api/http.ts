import axios from 'axios';

// Vite dev server의 /api 프록시가 http://localhost:3000 으로 전달한다 (vite.config.ts).
// 프론트에서 Riot API를 직접 호출하지 않고 항상 이 백엔드를 거친다.
export const http = axios.create({
  baseURL: '/api',
});
