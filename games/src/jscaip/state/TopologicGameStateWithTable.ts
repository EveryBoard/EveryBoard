import { Coord } from '../Coord';
import { TableUtils } from '../TableUtils';
import { TopologicBoardShape } from '../board-shape/TopologicBoardShape';
import { Direction } from '../direction/Direction';
import { Topology } from '../topology/Topology';

import { GameStateWithTable } from './GameStateWithTable';
import { TopologicGameState } from './TopologicGameState';

export class TopologicGameStateWithTable<P extends NonNullable<unknown>, D extends Direction>
    extends TopologicGameState<P, D>
{

    public static empty<P extends NonNullable<unknown>, D extends Direction>(
        unreachable: P,
        empty: P,
        topology: Topology<D>,
        shape: TopologicBoardShape<D>,
    ): TopologicGameState<P, D> {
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
        const gameStateWithTable: GameStateWithTable<P> = new GameStateWithTable(board, 0);
        return new TopologicGameStateWithTable(topology, shape, gameStateWithTable);
    }

    public constructor(
        topology: Topology<D>,
        shape: TopologicBoardShape<D>,
        private readonly gameStateWithTable: GameStateWithTable<P>,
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

    public override incrementTurn(): TopologicGameStateWithTable<P, D> {
        return new TopologicGameStateWithTable(
            this.getTopology(),
            this.getBoardShape(),
            this.gameStateWithTable.incrementTurn(),
        );
    }

    public withPieceAt(coord: Coord, value: P): this {
        return new TopologicGameStateWithTable(
            this.getTopology(),
            this.getBoardShape(),
            GameStateWithTable.withPieceAt(
                this.gameStateWithTable,
                coord,
                value,
                (oldState: GameStateWithTable<P>, newBoard: P[][]) => {
                    return new GameStateWithTable(newBoard, oldState.turn);
                },
            ),
        ) as this;
    }

    public getCenters(): Coord[] {
        return this.getBoardShape().getCenters();
    }

    public getAllCoords(): Coord[] {
        return this.getBoardShape().getAllCoords();
    }
}
