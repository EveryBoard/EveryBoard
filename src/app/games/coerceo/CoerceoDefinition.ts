import { CoerceoRules } from '@everyboard/games/coerceo';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { CoerceoTutorial } from './CoerceoTutorial';
import { CoerceoComponent } from './coerceo.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(CoerceoComponent, new CoerceoTutorial(), CoerceoRules.get());
}
