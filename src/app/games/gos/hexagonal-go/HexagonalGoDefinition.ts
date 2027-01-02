import { HexagonalGoRules } from '@everyboard/games/hexagonal-go';

import { GameDefinition } from '../../../components/normal-component/pick-game/GameInfo';

import { HexagonalGoTutorial } from './HexagonalGoTutorial';
import { HexagonalGoComponent } from './hexagonal-go.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(HexagonalGoComponent, new HexagonalGoTutorial(), HexagonalGoRules.get());
}
