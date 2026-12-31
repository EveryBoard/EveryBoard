import { QuebecCastlesRules } from '@everyboard/games/quebec-castles';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { QuebecCastlesTutorial } from './QuebecCastlesTutorial';
import { QuebecCastlesComponent } from './quebec-castles.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(QuebecCastlesComponent, new QuebecCastlesTutorial(), QuebecCastlesRules.get());
}
