import { KalahRules } from '@everyboard/games/kalah';

import { GameDefinition } from '../../../components/normal-component/pick-game/GameInfo';

import { KalahTutorial } from './KalahTutorial';
import { KalahComponent } from './kalah.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(KalahComponent, new KalahTutorial(), KalahRules.get());
}
