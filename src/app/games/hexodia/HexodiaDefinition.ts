import { HexodiaRules } from '@everyboard/games/hexodia';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { HexodiaTutorial } from './HexodiaTutorial';
import { HexodiaComponent } from './hexodia.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(HexodiaComponent, new HexodiaTutorial(), HexodiaRules.get());
}
