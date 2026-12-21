import { MGPOptional } from '@everyboard/lib';

import { Coord } from '../Coord';
import { FourStatePiece } from '../FourStatePiece';
import { Player } from '../Player';
import { Table } from '../TableUtils';

import { GameStateWithTable } from './GameStateWithTable';
import { TriangularCheckerBoard } from './TriangularCheckerBoard';

export abstract class TriangularGameState<T extends NonNullable<unknown>, SELF extends GameStateWithTable<T, SELF>>
    extends GameStateWithTable<T, SELF> {

    public static getEmptyNeighbors<U>(board: Table<U>, coord: Coord, empty: U): Coord[] {
        const neighbors: Coord[] = [];
        for (const neighbor of TriangularCheckerBoard.getNeighbors(coord)) {
            if (neighbor.isInRange(board[0].length, board.length) &&
                (board[neighbor.y][neighbor.x] === empty)) {
                neighbors.push(neighbor);
            }
        }
        return neighbors;
    }

    public getEmptyNeighbors(coord: Coord, empty: T): Coord[] {
        return TriangularGameState.getEmptyNeighbors(this.board, coord, empty);
    }

}

export abstract class FourStatePieceTriangularGameState<SELF extends TriangularGameState<FourStatePiece, SELF>>
    extends TriangularGameState<FourStatePiece, SELF> {

    public hasPieceBelongingTo(coord: Coord, player: Player): boolean {
        const optional: MGPOptional<FourStatePiece> = this.getOptionalPieceAt(coord);
        if (optional.isPresent()) {
            return optional.get().is(player);
        } else {
            return false;
        }
    }

}
