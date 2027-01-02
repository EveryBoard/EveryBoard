import { DiaballikRules } from '@everyboard/games/diaballik';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { DiaballikTutorial } from './DiaballikTutorial';
import { DiaballikComponent } from './diaballik.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(DiaballikComponent, new DiaballikTutorial(), DiaballikRules.get());
}
