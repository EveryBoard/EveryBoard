import { AbaloneRules } from '@everyboard/games/abalone';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { AbaloneTutorial } from './AbaloneTutorial';
import { AbaloneComponent } from './abalone.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(AbaloneComponent, new AbaloneTutorial(), AbaloneRules.get());
}
