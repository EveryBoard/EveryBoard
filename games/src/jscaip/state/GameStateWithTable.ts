import { MGPMap, MGPOptional, Utils, comparableEquals } from '@everyboard/lib';

import { Coord } from '../Coord';
import { CoordSet } from '../CoordSet';
import { Table, TableUtils } from '../TableUtils';

import { GameState } from './GameState';

export abstract class GameStateWithTable<
    Piece extends NonNullable<unknown>,
    Self extends GameStateWithTable<Piece, Self>
> extends GameState {

    public constructor(public readonly board: Table<Piece>, turn: number) {
        super(turn);
    }

    public abstract withBoardAndTurn(board: Table<Piece>, turn: number): Self;

    public withPieceAt(coord: Coord, value: Piece): Self {
        const newBoard: Piece[][] = this.getCopiedBoard();
        newBoard[coord.y][coord.x] = value;
        return this.withBoardAndTurn(newBoard, this.turn);
    }

    public incrementTurn(): Self {
        return this.withBoardAndTurn(this.getCopiedBoard(), this.turn + 1);
    }

    public withBoard(board: Table<Piece>): Self {
        return this.withBoardAndTurn(board, this.turn);
    }

    public getPieceAt(coord: Coord): Piece {
        Utils.assert(
            this.isOnBoard(coord),
            'Accessing coord not on board ' + coord + '.',
        );
        return this.getUnsafe(coord);
    }

    protected getUnsafe(coord: Coord): Piece {
        return this.board[coord.y][coord.x];
    }

    public hasPieceAt(coord: Coord, value: Piece): boolean {
        return this.isOnBoard(coord) &&
               comparableEquals(this.getUnsafe(coord), value);
    }

    public hasInequalPieceAt(coord: Coord, value: Piece): boolean {
        return this.isOnBoard(coord) &&
               comparableEquals(this.getUnsafe(coord), value) === false;
    }

    public getOptionalPieceAt(coord: Coord): MGPOptional<Piece> {
        if (this.isOnBoard(coord)) {
            const value: Piece = this.getUnsafe(coord);
            return MGPOptional.of(value);
        } else {
            return MGPOptional.empty();
        }
    }

    public getOptionalPieceAtXY(x: number, y: number): MGPOptional<Piece> {
        const coord: Coord = new Coord(x, y);
        return this.getOptionalPieceAt(coord);
    }

    public isOnBoard(coord: Coord): boolean {
        const width: number = this.getWidth();
        const height: number = this.getHeight();
        return coord.isInRange(width, height);
    }

    public isNotOnBoard(coord: Coord): boolean {
        return this.isOnBoard(coord) === false;
    }

    public getPieceAtXY(x: number, y: number): Piece {
        return this.getPieceAt(new Coord(x, y));
    }

    public forEachCoord(callback: (coord: Coord, content: Piece) => void): void {
        for (const { coord, content } of this.getCoordsAndContents()) {
            callback(coord, content);
        }
    }

    public findMatchingCoord(predicate: (coord: Coord, content: Piece) => boolean): MGPOptional<Coord> {
        for (const { coord, content } of this.getCoordsAndContents()) {
            const result: boolean = predicate(coord, content);
            if (result) {
                return MGPOptional.of(coord);
            }
        }
        return MGPOptional.empty();
    }

    public getCoordsAndContents(): { coord: Coord; content: Piece}[] {
        const coordsAndContents: { coord: Coord; content: Piece}[] = [];
        for (let y: number = 0; y < this.getHeight(); y++) {
            for (let x: number = 0; x < this.getWidth(); x++) {
                const coord: Coord = new Coord(x, y);
                if (this.isOnBoard(coord)) { // Could be overriden for unreachable coords
                    coordsAndContents.push({
                        coord,
                        content: this.getPieceAt(coord),
                    });
                }
            }
        }
        return coordsAndContents;
    }

    public allCoords(): Coord[] {
        const coords: Coord[] = [];
        this.forEachCoord((coord: Coord) => {
            coords.push(coord);
        });
        return coords;
    }

    public getCopiedBoard(): Piece[][] {
        return TableUtils.copy(this.board);
    }

    public toPieceMap(): MGPMap<Piece, CoordSet> {
        const map: MGPMap<Piece, CoordSet> = new MGPMap();
        for (const coordAndContent of this.getCoordsAndContents()) {
            const key: Piece = coordAndContent.content;
            const value: Coord = coordAndContent.coord;
            if (map.containsKey(key)) {
                const oldValue: CoordSet = map.get(key).get();
                map.put(key, oldValue.addElement(value));
            } else {
                map.set(key, new CoordSet([value]));
            }
        }
        return map;
    }

    public getWidth(): number {
        return this.board[0].length;
    }

    public getHeight(): number {
        return this.board.length;
    }

    public isHorizontalEdge(coord: Coord): boolean {
        const maxY: number = this.getHeight() - 1;
        return coord.y === 0 || coord.y === maxY;
    }

    public isVerticalEdge(coord: Coord): boolean {
        const maxX: number = this.getWidth() - 1;
        return coord.x === 0 || coord.x === maxX;
    }

    public isEdge(coord: Coord): boolean {
        return this.isHorizontalEdge(coord) ||
               this.isVerticalEdge(coord);
    }

    public isCorner(coord: Coord): boolean {
        return this.isHorizontalEdge(coord) &&
               this.isVerticalEdge(coord);
    }

    public countPieceInRow(piece: Piece, row: number): number {
        let result: number = 0;
        for (let x: number = 0; x < this.getWidth(); x++) {
            if (comparableEquals(this.board[row][x], piece)) {
                result++;
            }
        }
        return result;
    }

    public countPieceOnBoard(piece: Piece): number {
        let result: number = 0;
        for (const coordAndContent of this.getCoordsAndContents()) {
            if (comparableEquals(coordAndContent.content, piece)) {
                result++;
            }
        }
        return result;
    }

    public [Symbol.iterator](): IterableIterator<Piece> {
        const linedUpElements: Piece[] = [];
        for (const lines of this.board) {
            linedUpElements.push(...lines);
        }
        return linedUpElements.values();
    }

}

export class SimpleGameStateWithTable<
    P extends NonNullable<unknown>
> extends GameStateWithTable<P, SimpleGameStateWithTable<P>> {

    public override withBoardAndTurn(board: Table<P>, turn: number): SimpleGameStateWithTable<P> {
        return new SimpleGameStateWithTable(board, turn);
    }

}
