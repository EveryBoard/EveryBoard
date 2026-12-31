import { LinesOfActionRules } from '@everyboard/games/lines-of-action';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { LinesOfActionTutorial } from './LinesOfActionTutorial';
import { LinesOfActionComponent } from './lines-of-action.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(LinesOfActionComponent, new LinesOfActionTutorial(), LinesOfActionRules.get());
}
