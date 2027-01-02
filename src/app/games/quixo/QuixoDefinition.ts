import { QuixoRules } from '@everyboard/games/quixo';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { QuixoTutorial } from './QuixoTutorial';
import { QuixoComponent } from './quixo.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(QuixoComponent, new QuixoTutorial(), QuixoRules.get());
}
