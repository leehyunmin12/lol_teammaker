import { HttpException, HttpStatus } from '@nestjs/common';
import { Lane } from '../../common/types';

// STRICT 모드는 라인당 정확히 2명(팀별 1명씩)이 있어야 성립한다.
// 그 조건이 깨지면 애초에 탐색할 필요 없이 실패이므로, 어떤 라인이 문제인지 메시지에 담아준다.
export class NoValidCompositionException extends HttpException {
  constructor(laneCounts: Record<Lane, number>) {
    const problems = Object.entries(laneCounts)
      .filter(([, count]) => count !== 2)
      .map(
        ([lane, count]) =>
          `${lane} ${count < 2 ? `부족(${count}명)` : `초과(${count}명)`}`,
      );

    super(
      `STRICT 모드 조건을 만족하는 팀 조합이 없습니다. 라인당 정확히 2명씩 필요합니다: ${problems.join(', ')}`,
      HttpStatus.UNPROCESSABLE_ENTITY,
    );
  }
}
