import { SaharaRules } from '@everyboard/games/sahara';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { SaharaTutorial } from './SaharaTutorial';
import { SaharaComponent } from './sahara.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(SaharaComponent, new SaharaTutorial(), SaharaRules.get());
}
