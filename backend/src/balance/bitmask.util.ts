// 정수 n의 이진수에서 1의 개수를 센다 (Kernighan's algorithm).
// n &= n-1은 최하위 1비트를 하나씩 지우므로 반복 횟수가 곧 1의 개수다.
export function popcount(n: number): number {
  let x = n;
  let count = 0;
  while (x > 0) {
    x &= x - 1;
    count += 1;
  }
  return count;
}
