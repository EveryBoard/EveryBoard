import { YinshRules } from '@everyboard/games/yinsh';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { YinshTutorial } from './YinshTutorial';
import { YinshComponent } from './yinsh.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(YinshComponent, new YinshTutorial(), YinshRules.get());
}
