import { LodestoneRules } from '@everyboard/games/lodestone';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { LodestoneTutorial } from './LodestoneTutorial';
import { LodestoneComponent } from './lodestone.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(LodestoneComponent, new LodestoneTutorial(), LodestoneRules.get());
}
