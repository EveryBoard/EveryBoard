import { MGPOptional } from '@everyboard/lib';

import { Coord } from '../Coord';
import { Player } from '../Player';
import { Table } from '../TableUtils';

import { GameStateWithTable } from './GameStateWithTable';

export class Stack<T> {

    // public static EMPTY: Stack<T> = new Stack<T>([]);

    // The list of pieces is from top to bottom
    public constructor(public readonly pieces: ReadonlyArray<T>) {}

    public from(pieces: ReadonlyArray<T>): this {
        return new Stack(pieces) as this; // TODO: not piece ?
    }

    public isEmpty(): boolean {
        return this.pieces.length === 0;
    }

    public isOccupied(): boolean {
        return this.pieces.length > 0;
    }

    public getCommander(): T {
        return this.pieces[0];
    }

    public getPiecesUnderCommander(): this {
        return this.from(this.pieces.slice(1));
    }

    public capturePiece(piece: T): this {
        return this.from(this.pieces.concat(piece));
    }

    public addStackBelow(stack: Stack<T>): this {
        return this.from(this.pieces.concat(stack.pieces));
    }

    public getStackSize(): number {
        return this.pieces.length;
    }

    public get(index: number): T {
        return this.pieces[index];
    }
}

export class GameStateWithTableStack<T, S extends Stack<T> = Stack<T>> extends GameStateWithTable<S> {

    protected constructor(board: Table<S>, turn: number) {
        // Constructor is protected so that we use Even/OddCheckersState instead to check the validity at construction
        super(board, turn);
    }

    public from(board: Table<S>, turn: number): this {
        return new GameStateWithTableStack(board, turn) as this;
    }

    public set(coord: Coord, value: S): this {
        const nextBoard: S[][] = this.getCopiedBoard();
        nextBoard[coord.y][coord.x] = value;
        return GameStateWithTable.setPieceAt(
            this,
            coord,
            value,
            (_: this, newBoard: Table<S>) => {
                return new GameStateWithTableStack(newBoard, this.turn) as this;
            },
        );
    }

    public remove(coord: Coord): this {
        return this.set(coord, this.getPieceAt(coord).from([]));
    }

    public incrementTurn(): this {
        return this.from(this.getCopiedBoard(), this.turn + 1);
    }

    public getFinishLineOf(player: Player): number {
        if (player === Player.ZERO) {
            return 0;
        } else {
            return this.getHeight() - 1;
        }
    }

    public isEmptyAt(coord: Coord): boolean {
        const optional: MGPOptional<S> = this.getOptionalPieceAt(coord);
        if (optional.isPresent()) {
            return optional.get().isEmpty();
        } else {
            return false;
        }
    }

}
