import { ReversiRules } from '@everyboard/games/reversi';

import { GameDefinition } from '../../../components/normal-component/pick-game/GameInfo';

import { ReversiTutorial } from './ReversiTutorial';
import { ReversiComponent } from './reversi.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(ReversiComponent, new ReversiTutorial(), ReversiRules.get());
}
