import { DiamRules } from '@everyboard/games/diam';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { DiamTutorial } from './DiamTutorial';
import { DiamComponent } from './diam.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(DiamComponent, new DiamTutorial(), DiamRules.get());
}
