import { P4Rules } from '@everyboard/games/p4';

import { GameDefinition } from '../../components/normal-component/pick-game/GameInfo';

import { P4Tutorial } from './P4Tutorial';
import { P4Component } from './p4.component';

export function createDefinition(): GameDefinition {
    return new GameDefinition(P4Component, new P4Tutorial(), P4Rules.get());
}
