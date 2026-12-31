import { NewGameRules } from '@everyboard/games/new-game';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { NewGameTutorial } from './NewGameTutorial';
import { NewGameComponent } from './new-game.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(NewGameComponent, new NewGameTutorial(), NewGameRules.get());
}
