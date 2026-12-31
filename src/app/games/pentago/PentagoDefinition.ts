import { PentagoRules } from '@everyboard/games/pentago';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { PentagoTutorial } from './PentagoTutorial';
import { PentagoComponent } from './pentago.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(PentagoComponent, new PentagoTutorial(), PentagoRules.get());
}
