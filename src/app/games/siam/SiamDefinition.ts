import { SiamRules } from '@everyboard/games/siam';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { SiamTutorial } from './SiamTutorial';
import { SiamComponent } from './siam.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(SiamComponent, new SiamTutorial(), SiamRules.get());
}
