import { AbstractNInARowHelper } from './NInARowHelper';
import { PlayerOrNone } from './Player';
import { EightDirection } from './direction/EightDirection';
import { GameStateWithTable } from './state/GameStateWithTable';

export class EightDirectionNInARowHelper<
    T extends NonNullable<unknown>,
    S extends GameStateWithTable<T, S>,
> extends AbstractNInARowHelper<T, S> {

    public constructor(
        getOwner: (piece: T) => PlayerOrNone,
        N: number,
    ) {
        super(getOwner, N, EightDirection.EIGHT_DIRECTIONS);
    }

}
