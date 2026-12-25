import { Coord } from '../Coord';
import { TopologicBoardShape } from '../board-shape/TopologicBoardShape';
import { Direction } from '../direction/Direction';
import { Topology } from '../topology/Topology';

import { GameState } from './GameState';

export abstract class TopologicGameState<
    P extends NonNullable<unknown>,
    SELF extends TopologicGameState<P, SELF, D>,
    D extends Direction
> extends GameState {

    public constructor(
        turn: number,
        private readonly topology: Topology<D>,
        private readonly boardShape: TopologicBoardShape<D>,
    ) {
        super(turn);
    }

    public getTopology(): Topology<D> {
        return this.topology;
    }

    public getBoardShape(): TopologicBoardShape<D> {
        return this.boardShape;
    }

    public abstract getCoordsAndContents(): { coord: Coord; content: P }[];

    public abstract getPieceAt(coord: Coord): P;

    public abstract hasPieceAt(coord: Coord, value: P): boolean;

    public abstract withPieceAt(coord: Coord, value: P): SELF;

    public abstract isNotOnBoard(coord: Coord): boolean;

    public abstract isOnBoard(coord: Coord): boolean;

    public abstract incrementTurn(): SELF;

    public abstract getCenters(): Coord[];

    public abstract getAllCoords(): Coord[];
}
