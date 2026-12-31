import { PenteRules } from '@everyboard/games/pente';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { PenteTutorial } from './PenteTutorial';
import { PenteComponent } from './pente.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(PenteComponent, new PenteTutorial(), PenteRules.get());
}
