import { MGPOptional } from '@everyboard/lib';

import { Coord } from './Coord';
import { AbstractNInARowHelper } from './NInARowHelper';
import { PlayerOrNone } from './Player';
import { TopologicBoardShape } from './board-shape/TopologicBoardShape';
import { Direction } from './direction/Direction';
import { GameStateWithTable } from './state/GameStateWithTable';

export class TopologicNInARowHelper<
    PIECE extends NonNullable<unknown>,
    STATE extends GameStateWithTable<PIECE, STATE>,
    DIRECTION extends Direction
> extends AbstractNInARowHelper<PIECE, STATE, DIRECTION> {

    public constructor(
        getOwner: (piece: PIECE) => PlayerOrNone,
        N: number,
        public readonly shape: TopologicBoardShape<DIRECTION>,
    ) {
        super(getOwner, N, shape.getTopology().getDirections().toList());
    }

    protected override getNextCoord(coord: Coord, dir: DIRECTION, distance: number = 1): MGPOptional<Coord> {
        return this.shape.getNextCoord(coord, dir, distance);
    }
}
