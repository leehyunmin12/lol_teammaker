import { SummonerProfile } from './summoner-profile.interface';

// balance 모듈의 최종 산출물. 5:5 분배 결과 + 밸런스 지표를 함께 반환해서
// 클라이언트가 "얼마나 균형 잡힌 결과인지"도 보여줄 수 있게 한다.
export interface TeamResult {
  blue: SummonerProfile[];
  red: SummonerProfile[];
  blueScore: number;
  redScore: number;
  scoreDiff: number; // 두 팀 score 합의 차이 (작을수록 균형)
  winRate: { blue: number; red: number }; // 두 값의 합은 항상 100
}
