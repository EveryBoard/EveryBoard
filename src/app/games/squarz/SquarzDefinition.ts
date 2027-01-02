import { SquarzRules } from '@everyboard/games/squarz';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { SquarzTutorial } from './SquarzTutorial';
import { SquarzComponent } from './squarz.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(SquarzComponent, new SquarzTutorial(), SquarzRules.get());
}
