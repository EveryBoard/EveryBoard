import { Coord } from '../Coord';
import { TableUtils } from '../TableUtils';
import { TopologicBoardShape } from '../board-shape/TopologicBoardShape';
import { Direction } from '../direction/Direction';
import { Topology } from '../topology/Topology';

import { SimpleGameStateWithTable } from './GameStateWithTable';
import { TopologicGameState } from './TopologicGameState';

export class TopologicGameStateWithTable<
    PIECE extends NonNullable<unknown>,
    DIRECTION extends Direction,
    // STATE extends GameStateWithTable<PIECE, STATE>
> extends TopologicGameState<
    PIECE,
    TopologicGameStateWithTable<PIECE, DIRECTION>,
    DIRECTION
> {
    public static empty<
        PIECE extends NonNullable<unknown>,
        // STATE extends GameStateWithTable<PIECE, STATE>,
        DIRECTION extends Direction
    >(
        unreachable: PIECE,
        empty: PIECE,
        topology: Topology<DIRECTION>,
        shape: TopologicBoardShape<DIRECTION>,
    ): TopologicGameStateWithTable<PIECE, DIRECTION> {
        let maxX: number = 0;
        let maxY: number = 0;
        for (const coord of shape.getAllCoords()) {
            maxX = Math.max(maxX, coord.x);
            maxY = Math.max(maxY, coord.y);
        }
        const board: PIECE[][] = TableUtils.create(maxX + 1, maxY + 1, unreachable);
        for (const coord of shape.getAllCoords()) {
            board[coord.y][coord.x] = empty;
        }
        const gameStateWithTable: SimpleGameStateWithTable<PIECE> = new SimpleGameStateWithTable(board, 0);
        return new TopologicGameStateWithTable(topology, shape, gameStateWithTable);
    }

    public constructor(
        topology: Topology<DIRECTION>,
        shape: TopologicBoardShape<DIRECTION>,
        public readonly gameStateWithTable: SimpleGameStateWithTable<PIECE>,
    ) {
        super(gameStateWithTable.turn, topology, shape);
    }

    public override withPieceAt(coord: Coord, value: PIECE): TopologicGameStateWithTable<PIECE, DIRECTION> {
        return new TopologicGameStateWithTable(
            this.getTopology(),
            this.getBoardShape(),
            this.gameStateWithTable.withPieceAt(coord, value),
        );
    }

    public override getCoordsAndContents(): { coord: Coord; content: PIECE }[] {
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

    public getPieceAt(coord: Coord): PIECE {
        return this.gameStateWithTable.getPieceAt(coord);
    }

    public hasPieceAt(coord: Coord, value: PIECE): boolean {
        return this.gameStateWithTable.hasPieceAt(coord, value);
    }

    public isOnBoard(coord: Coord): boolean {
        return this.getBoardShape().isOnBoard(coord);
    }

    public isNotOnBoard(coord: Coord): boolean {
        return this.getBoardShape().isNotOnBoard(coord);
    }

    public override incrementTurn(): TopologicGameStateWithTable<PIECE, DIRECTION> {
        return new TopologicGameStateWithTable(
            this.getTopology(),
            this.getBoardShape(),
            this.gameStateWithTable.incrementTurn(),
        );
    }

    // public withPieceAt(coord: Coord, value: PIECE): this {
    //     return new TopologicGameStateWithTable(
    //         this.getTopology(),
    //         this.getBoardShape(),
    //         GameStateWithTable.withPieceAt(
    //             this.gameStateWithTable,
    //             coord,
    //             value,
    //             (oldState: GameStateWithTable<PIECE>, newBoard: PIECE[][]) => {
    //                 return new GameStateWithTable(newBoard, oldState.turn);
    //             },
    //         ),
    //     ) as this;
    // }

    public getCenters(): Coord[] {
        return this.getBoardShape().getCenters();
    }

    public getAllCoords(): Coord[] {
        return this.getBoardShape().getAllCoords();
    }
}
