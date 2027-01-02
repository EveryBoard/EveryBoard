import { ToricReversiRules } from '@everyboard/games/toric-reversi';

import { GameDefinition } from '../../../components/normal-component/pick-game/GameInfo';

import { ToricReversiTutorial } from './ToricReversiTutorial';
import { ToricReversiComponent } from './toric-reversi.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(ToricReversiComponent, new ToricReversiTutorial(), ToricReversiRules.get());
}
