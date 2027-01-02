import { LascaRules } from '@everyboard/games/lasca';

import { GameDefinition } from '../../../components/normal-component/pick-game/GameInfo';

import { LascaTutorial } from './LascaTutorial';
import { LascaComponent } from './lasca.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(LascaComponent, new LascaTutorial(), LascaRules.get());
}
