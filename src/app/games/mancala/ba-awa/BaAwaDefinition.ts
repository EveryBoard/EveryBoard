import { BaAwaRules } from '@everyboard/games/ba-awa';

import { GameDefinition } from '../../../components/normal-component/pick-game/GameInfo';

import { BaAwaTutorial } from './BaAwaTutorial';
import { BaAwaComponent } from './ba-awa.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(BaAwaComponent, new BaAwaTutorial(), BaAwaRules.get());
}
