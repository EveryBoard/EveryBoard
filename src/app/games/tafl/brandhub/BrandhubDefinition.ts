import { BrandhubRules } from '@everyboard/games/brandhub';

import { GameDefinition } from '../../../components/normal-component/pick-game/GameInfo';

import { BrandhubTutorial } from './BrandhubTutorial';
import { BrandhubComponent } from './brandhub.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(BrandhubComponent, new BrandhubTutorial(), BrandhubRules.get());
}
