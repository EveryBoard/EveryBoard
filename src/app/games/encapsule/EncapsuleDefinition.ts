import { EncapsuleRules } from '@everyboard/games/encapsule';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { EncapsuleTutorial } from './EncapsuleTutorial';
import { EncapsuleComponent } from './encapsule.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(EncapsuleComponent, new EncapsuleTutorial(), EncapsuleRules.get());
}
