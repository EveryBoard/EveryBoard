import { BashniRules } from '@everyboard/games/bashni';

import { GameDefinition } from '../../../components/normal-component/pick-game/GameInfo';

import { BashniTutorial } from './BashniTutorial';
import { BashniComponent } from './bashni.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(BashniComponent, new BashniTutorial(), BashniRules.get());
}
