import { DvonnRules } from '@everyboard/games/dvonn';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { DvonnTutorial } from './DvonnTutorial';
import { DvonnComponent } from './dvonn.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(DvonnComponent, new DvonnTutorial(), DvonnRules.get());
}
