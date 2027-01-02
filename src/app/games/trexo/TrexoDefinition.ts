import { TrexoRules } from '@everyboard/games/trexo';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { TrexoTutorial } from './TrexoTutorial';
import { TrexoComponent } from './trexo.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(TrexoComponent, new TrexoTutorial(), TrexoRules.get());
}
