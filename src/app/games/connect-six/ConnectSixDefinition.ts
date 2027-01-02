import { ConnectSixRules } from '@everyboard/games/connect-six';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { ConnectSixTutorial } from './ConnectSixTutorial';
import { ConnectSixComponent } from './connect-six.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(ConnectSixComponent, new ConnectSixTutorial(), ConnectSixRules.get());
}
