import { ApagosRules } from '@everyboard/games/apagos';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { ApagosTutorial } from './ApagosTutorial';
import { ApagosComponent } from './apagos.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(ApagosComponent, new ApagosTutorial(), ApagosRules.get());
}
