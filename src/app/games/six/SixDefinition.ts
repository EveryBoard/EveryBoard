import { SixRules } from '@everyboard/games/six';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { SixTutorial } from './SixTutorial';
import { SixComponent } from './six.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(SixComponent, new SixTutorial(), SixRules.get());
}
