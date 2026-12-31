import { AwaleRules } from '@everyboard/games/awale';

import { GameDefinition } from '../../../components/normal-component/pick-game/GameInfo';

import { AwaleTutorial } from './AwaleTutorial';
import { AwaleComponent } from './awale.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(AwaleComponent, new AwaleTutorial(), AwaleRules.get());
}
