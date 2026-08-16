import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { BalancePlayerDto } from './balance-player.dto';

// trim + 소문자로 정규화해서 비교한다. "Faker#KR1"과 "faker#KR1"도 같은 사람으로 취급.
function normalize(riotId: string): string {
  return riotId.trim().toLowerCase();
}

@ValidatorConstraint({ name: 'UniqueRiotIds', async: false })
export class UniqueRiotIdsConstraint implements ValidatorConstraintInterface {
  validate(players: unknown): boolean {
    if (!Array.isArray(players)) {
      return true; // 배열 자체의 타입 검증은 @IsArray가 담당
    }

    const riotIds = (players as BalancePlayerDto[])
      .map((player) =>
        typeof player?.riotId === 'string' ? normalize(player.riotId) : null,
      )
      .filter((id): id is string => id !== null);

    return riotIds.length === new Set(riotIds).size;
  }

  defaultMessage(args: ValidationArguments): string {
    return `${args.property}에 중복된 Riot ID가 있습니다`;
  }
}

export function ValidateUniqueRiotIds(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: UniqueRiotIdsConstraint,
    });
  };
}
