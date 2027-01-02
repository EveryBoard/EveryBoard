import { MGPOptional } from '@everyboard/lib';

import { Coord } from '../Coord';
import { FourStatePiece } from '../FourStatePiece';
import { Player } from '../Player';
import { Table } from '../TableUtils';

import { GameStateWithTable } from './GameStateWithTable';
import { TriangularCheckerBoard } from './TriangularCheckerBoard';


export abstract class TriangularGameState<
    Piece extends NonNullable<unknown>,
    Self extends GameStateWithTable<Piece, Self>
> extends GameStateWithTable<Piece, Self> {

    public static getEmptyNeighbors<P>(board: Table<P>, coord: Coord, empty: P): Coord[] {
        const neighbors: Coord[] = [];
        for (const neighbor of TriangularCheckerBoard.getNeighbors(coord)) {
            if (neighbor.isInRange(board[0].length, board.length) &&
                (board[neighbor.y][neighbor.x] === empty)) {
                neighbors.push(neighbor);
            }
        }
        return neighbors;
    }

    public getEmptyNeighbors(coord: Coord, empty: Piece): Coord[] {
        return TriangularGameState.getEmptyNeighbors(this.board, coord, empty);
    }

}


export abstract class FourStatePieceTriangularGameState<Self extends TriangularGameState<FourStatePiece, Self>>
    extends TriangularGameState<FourStatePiece, Self> {

    public hasPieceBelongingTo(coord: Coord, player: Player): boolean {
        const optional: MGPOptional<FourStatePiece> = this.getOptionalPieceAt(coord);
        if (optional.isPresent()) {
            return optional.get().is(player);
        } else {
            return false;
        }
    }

}
