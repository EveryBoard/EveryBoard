import { Coord } from '../Coord';
import { TableUtils } from '../TableUtils';
import { TopologicBoardShape } from '../board-shape/TopologicBoardShape';
import { Direction } from '../direction/Direction';
import { Topology } from '../topology/Topology';

import { GameStateWithTable } from './GameStateWithTable';
import { TopologicGameState } from './TopologicGameState';

export class TopologicGameStateWithTable<
    S extends GameStateWithTable<P, S>,
    P extends NonNullable<unknown>,
    D extends Direction,
> extends TopologicGameState<P, D, TopologicGameStateWithTable<S, P, D>> {

    public static empty<
        S extends GameStateWithTable<P, S>,
        P extends NonNullable<unknown>,
        D extends Direction,
    >(
        unreachable: P,
        empty: P,
        topology: Topology<D>,
        shape: TopologicBoardShape<D>,
        emptyState: S,
    ): TopologicGameStateWithTable<S, P, D> {
        let maxX: number = 0;
        let maxY: number = 0;
        for (const coord of shape.getAllCoords()) {
            maxX = Math.max(maxX, coord.x);
            maxY = Math.max(maxY, coord.y);
        }
        const board: P[][] = TableUtils.create(maxX + 1, maxY + 1, unreachable);
        for (const coord of shape.getAllCoords()) {
            board[coord.y][coord.x] = empty;
        }
        const gameStateWithTable: S = emptyState.withBoard(board);
        return new TopologicGameStateWithTable(topology, shape, gameStateWithTable);
    }

    public constructor(
        topology: Topology<D>,
        shape: TopologicBoardShape<D>,
        private readonly gameStateWithTable: S,
    ) {
        super(gameStateWithTable.turn, topology, shape);
    }

    public override getCoordsAndContents(): { coord: Coord; content: P }[] {
        return this
            .getBoardShape()
            .getAllCoords()
            .map((coord: Coord) => {
                return {
                    coord,
                    content: this.gameStateWithTable.getPieceAt(coord),
                };
            });
    }

    public getPieceAt(coord: Coord): P {
        return this.gameStateWithTable.getPieceAt(coord);
    }

    public hasPieceAt(coord: Coord, value: P): boolean {
        return this.gameStateWithTable.hasPieceAt(coord, value);
    }

    public isOnBoard(coord: Coord): boolean {
        return this.getBoardShape().isOnBoard(coord);
    }

    public isNotOnBoard(coord: Coord): boolean {
        return this.getBoardShape().isNotOnBoard(coord);
    }

    public override incrementTurn(): TopologicGameStateWithTable<S, P, D> {
        return new TopologicGameStateWithTable(
            this.getTopology(),
            this.getBoardShape(),
            this.gameStateWithTable.incrementTurn(),
        );
    }

    public override withPieceAt(coord: Coord, value: P): TopologicGameStateWithTable<S, P, D> {
        return new TopologicGameStateWithTable(
            this.getTopology(),
            this.getBoardShape(),
            this.gameStateWithTable.withPieceAt(coord, value),
        );
    }

    public getCenters(): Coord[] {
        return this.getBoardShape().getCenters();
    }

    public getAllCoords(): Coord[] {
        return this.getBoardShape().getAllCoords();
    }
}
