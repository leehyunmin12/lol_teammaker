import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import { BalanceService } from './balance.service';
import { BalanceRequestDto } from './dto/balance-request.dto';
import { TeamResult } from '../common/types';

// 10명 전원 조회에 성공해야만 200으로 팀 조합을 내려준다.
// 한 명이라도 실패하면(존재하지 않는 Riot ID 등) 422로 실패 목록을 돌려줘서
// 프론트가 해당 입력 칸만 다시 받게 한다 (balance.service.ts의 PartialSummonerFailureException).
@Controller('balance')
export class BalanceController {
  constructor(private readonly balanceService: BalanceService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Riot ID 10명을 조회해 균형 잡힌 5:5 팀 조합 상위 3개를 반환',
  })
  @ApiOkResponse({ description: 'scoreDiff 오름차순 상위 3개 TeamResult' })
  @ApiUnprocessableEntityResponse({
    description: '일부 Riot ID 조회 실패 또는 STRICT 라인 조합 불가',
  })
  createBalancedTeams(@Body() dto: BalanceRequestDto): Promise<TeamResult[]> {
    return this.balanceService.createBalancedTeams(dto);
  }
}
