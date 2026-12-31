import { NInARowHelper } from './NInARowHelper';
import { PlayerOrNone } from './Player';
import { EightDirection } from './direction/EightDirection';
import { GameStateWithCoords } from './state/GameStateWithCoords';

export class EightDirectionNInARowHelper<
    P extends NonNullable<unknown>
> extends NInARowHelper<P, GameStateWithCoords<P>> {

    public constructor(
        getOwner: (piece: P, state?: GameStateWithCoords<P>) => PlayerOrNone,
        N: number,
    ) {
        super(getOwner, N, EightDirection.EIGHT_DIRECTIONS);
    }

}
