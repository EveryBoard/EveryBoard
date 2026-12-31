import { MartianChessRules } from '@everyboard/games/martian-chess';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { MartianChessTutorial } from './MartianChessTutorial';
import { MartianChessComponent } from './martian-chess.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(MartianChessComponent, new MartianChessTutorial(), MartianChessRules.get());
}
