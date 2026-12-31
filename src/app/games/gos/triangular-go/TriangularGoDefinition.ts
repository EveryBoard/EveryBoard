import { TriangularGoRules } from '@everyboard/games/triangular-go';

import { GameDefinition } from '../../../components/normal-component/pick-game/GameInfo';

import { TriangularGoTutorial } from './TriangularGoTutorial';
import { TriangularGoComponent } from './triangular-go.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(TriangularGoComponent, new TriangularGoTutorial(), TriangularGoRules.get());
}
