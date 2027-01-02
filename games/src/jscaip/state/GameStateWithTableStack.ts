import { MGPOptional } from '@everyboard/lib';

import { Coord } from '../Coord';
import { Player } from '../Player';
import { Table } from '../TableUtils';

import { GameStateWithTable } from './GameStateWithTable';

export abstract class Stack<PIECE, SELF extends Stack<PIECE, SELF>> {

    // The list of pieces is from top to bottom
    public constructor(public readonly pieces: ReadonlyArray<PIECE>) {}

    public abstract from(pieces: ReadonlyArray<PIECE>): SELF;

    public isEmpty(): boolean {
        return this.pieces.length === 0;
    }

    public isOccupied(): boolean {
        return this.pieces.length > 0;
    }

    public getCommander(): PIECE {
        return this.pieces[0];
    }

    public getPiecesUnderCommander(): SELF {
        return this.from(this.pieces.slice(1));
    }

    public capturePiece(piece: PIECE): SELF {
        return this.from(this.pieces.concat(piece));
    }

    public addStackBelow(stack: SELF): SELF {
        return this.from(this.pieces.concat(stack.pieces));
    }

    public getStackSize(): number {
        return this.pieces.length;
    }

    public get(index: number): PIECE {
        return this.pieces[index];
    }
}

export abstract class GameStateWithTableStack<
    PIECE,
    STACK extends Stack<PIECE, STACK>,
    SELF extends GameStateWithTable<STACK, SELF>
> extends GameStateWithTable<STACK, SELF> {

    protected constructor(board: Table<STACK>, turn: number) {
        // Constructor is protected so that we use Even/OddCheckersState instead to check the validity at construction
        super(board, turn);
    }

    public remove(coord: Coord): SELF {
        return this.withPieceAt(coord, this.getPieceAt(coord).from([]));
    }

    public getFinishLineOf(player: Player): number {
        if (player === Player.ZERO) {
            return 0;
        } else {
            return this.getHeight() - 1;
        }
    }

    public isEmptyAt(coord: Coord): boolean {
        const optional: MGPOptional<STACK> = this.getOptionalPieceAt(coord);
        if (optional.isPresent()) {
            return optional.get().isEmpty();
        } else {
            return false;
        }
    }

}
