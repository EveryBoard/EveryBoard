import { ConspirateursRules } from '@everyboard/games/conspirateurs';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { ConspirateursTutorial } from './ConspirateursTutorial';
import { ConspirateursComponent } from './conspirateurs.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(ConspirateursComponent, new ConspirateursTutorial(), ConspirateursRules.get());
}
