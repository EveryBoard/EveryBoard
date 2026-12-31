import { PylosRules } from '@everyboard/games/pylos';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { PylosTutorial } from './PylosTutorial';
import { PylosComponent } from './pylos.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(PylosComponent, new PylosTutorial(), PylosRules.get());
}
