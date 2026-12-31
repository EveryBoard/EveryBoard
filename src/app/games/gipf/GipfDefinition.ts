import { GipfRules } from '@everyboard/games/gipf';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { GipfTutorial } from './GipfTutorial';
import { GipfComponent } from './gipf.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(GipfComponent, new GipfTutorial(), GipfRules.get());
}
