import { InternationalCheckersRules } from '@everyboard/games/international-checkers';

import { GameDefinition } from '../../../components/normal-component/pick-game/GameInfo';

import { InternationalCheckersTutorial } from './InternationalCheckersTutorial';
import { InternationalCheckersComponent } from './international-checkers.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(
        InternationalCheckersComponent,
        new InternationalCheckersTutorial(),
        InternationalCheckersRules.get(),
    );
}
