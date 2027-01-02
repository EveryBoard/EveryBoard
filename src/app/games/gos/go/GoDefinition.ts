import { GoRules } from '@everyboard/games/go';

import { GameDefinition } from '../../../components/normal-component/pick-game/GameInfo';

import { GoTutorial } from './GoTutorial';
import { GoComponent } from './go.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(GoComponent, new GoTutorial(), GoRules.get());
}
