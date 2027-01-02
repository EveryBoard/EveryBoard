import { HiveRules } from '@everyboard/games/hive';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { HiveTutorial } from './HiveTutorial';
import { HiveComponent } from './hive.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(HiveComponent, new HiveTutorial(), HiveRules.get());
}
