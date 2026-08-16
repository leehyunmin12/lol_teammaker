import { Controller } from '@nestjs/common';

// 의도적으로 라우트가 비어 있다. Riot 원본 응답을 그대로 노출하지 않기 위해
// 클라이언트는 항상 summoner 모듈의 가공된 엔드포인트만 사용해야 한다.
@Controller('riot')
export class RiotController {}
