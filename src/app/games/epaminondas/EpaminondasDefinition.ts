import { EpaminondasRules } from '@everyboard/games/epaminondas';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { EpaminondasTutorial } from './EpaminondasTutorial';
import { EpaminondasComponent } from './epaminondas.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(EpaminondasComponent, new EpaminondasTutorial(), EpaminondasRules.get());
}
