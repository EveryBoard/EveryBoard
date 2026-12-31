import { TeekoRules } from '@everyboard/games/teeko';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { TeekoTutorial } from './TeekoTutorial';
import { TeekoComponent } from './teeko.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(TeekoComponent, new TeekoTutorial(), TeekoRules.get());
}
