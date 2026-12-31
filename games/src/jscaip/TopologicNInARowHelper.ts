import { MGPOptional } from '@everyboard/lib';

import { Coord } from './Coord';
import { NInARowHelper } from './NInARowHelper';
import { PlayerOrNone } from './Player';
import { TopologicBoardShape } from './board-shape/TopologicBoardShape';
import { Direction } from './direction/Direction';
import { TopologicGameState } from './state/TopologicGameState';

export class TopologicNInARowHelper<
    P extends NonNullable<unknown>,
    S extends TopologicGameState<P, D, S>,
    D extends Direction
> extends NInARowHelper<P, S, D> {

    public constructor(
        getOwner: (piece: P, state: S) => PlayerOrNone,
        N: number,
        public readonly shape: TopologicBoardShape<D>,
    ) {
        super(getOwner, N, shape.getTopology().getDirections().toList());
    }

    protected override getNextCoord(coord: Coord, dir: D, distance: number = 1): MGPOptional<Coord> {
        return this.shape.getNextCoord(coord, dir, distance);
    }
}
