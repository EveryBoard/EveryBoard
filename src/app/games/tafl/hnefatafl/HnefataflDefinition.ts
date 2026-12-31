import { HnefataflRules } from '@everyboard/games/hnefatafl';

import { GameDefinition } from '../../../components/normal-component/pick-game/GameInfo';

import { HnefataflTutorial } from './HnefataflTutorial';
import { HnefataflComponent } from './hnefatafl.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(HnefataflComponent, new HnefataflTutorial(), HnefataflRules.get());
}
