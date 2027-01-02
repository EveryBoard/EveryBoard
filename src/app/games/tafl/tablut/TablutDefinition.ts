import { TablutRules } from '@everyboard/games/tablut';

import { GameDefinition } from '../../../components/normal-component/pick-game/GameInfo';

import { TablutTutorial } from './TablutTutorial';
import { TablutComponent } from './tablut.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(TablutComponent, new TablutTutorial(), TablutRules.get());
}
