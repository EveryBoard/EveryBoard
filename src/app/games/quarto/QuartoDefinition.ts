import { QuartoRules } from '@everyboard/games/quarto';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { QuartoTutorial } from './QuartoTutorial';
import { QuartoComponent } from './quarto.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(QuartoComponent, new QuartoTutorial(), QuartoRules.get());
}
