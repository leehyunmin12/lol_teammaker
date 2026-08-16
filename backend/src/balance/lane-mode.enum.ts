// riot/summoner 모듈이 공유하는 도메인 개념이 아니라 balance 요청에만 쓰이는 옵션이라
// common/types가 아니라 이 모듈 안에 둔다.
export enum LaneMode {
  STRICT = 'STRICT', // 양 팀 모두 5라인이 정확히 하나씩
  FLEXIBLE = 'FLEXIBLE', // 라인 무시, 점수만으로 분배
}
