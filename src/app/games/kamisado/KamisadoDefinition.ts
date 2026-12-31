import { KamisadoRules } from '@everyboard/games/kamisado';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { KamisadoTutorial } from './KamisadoTutorial';
import { KamisadoComponent } from './kamisado.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(KamisadoComponent, new KamisadoTutorial(), KamisadoRules.get());
}
