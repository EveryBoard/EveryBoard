import { ZoomedGoRules } from '@everyboard/games/zoomed-go';

import { GameDefinition } from '../../../components/normal-component/pick-game/GameInfo';

import { ZoomedGoTutorial } from './ZoomedGoTutorial';
import { ZoomedGoComponent } from './zoomed-go.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(ZoomedGoComponent, new ZoomedGoTutorial(), ZoomedGoRules.get());
}
