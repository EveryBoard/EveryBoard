import { MGPMap, MGPOptional, Set } from '@everyboard/lib';

import { Coord } from '../../jscaip/Coord';
import { Player } from '../../jscaip/Player';
import { PlayerMap } from '../../jscaip/PlayerMap';
import { Table } from '../../jscaip/TableUtils';
import { GameStateWithTable } from '../../jscaip/state/GameStateWithTable';

import { MartianChessMove } from './MartianChessMove';
import { MartianChessPiece } from './MartianChessPiece';

export class MartianChessCapture {

    public static of(pieces: MartianChessPiece[]): MartianChessCapture {
        const map: MGPMap<MartianChessPiece, number> = new MGPMap<MartianChessPiece, number>();
        for (const piece of pieces) {
            MartianChessCapture.addToMap(map, piece);
        }
        return new MartianChessCapture(map);
    }

    public static addToMap(map: MGPMap<MartianChessPiece, number>, piece: MartianChessPiece): void {
        const oldValue: MGPOptional<number> = map.get(piece);
        if (oldValue.isPresent()) {
            map.replace(piece, oldValue.get() + 1);
        } else {
            map.set(piece, 1);
        }
    }

    public constructor(public readonly captures: MGPMap<MartianChessPiece, number>) {
        captures.makeImmutable();
    }

    public toValue(): number {
        let sum: number = 0;
        for (const [piece, value] of this.captures) {
            sum += piece.getValue() * value;
        }
        return sum;
    }

    public add(piece: MartianChessPiece): MartianChessCapture {
        const newMap: MGPMap<MartianChessPiece, number> = this.captures.getCopy();
        MartianChessCapture.addToMap(newMap, piece);
        return new MartianChessCapture(newMap);
    }
}

export class MartianChessState extends GameStateWithTable<MartianChessPiece, MartianChessState> {

    public static readonly WIDTH: number = 4;

    public static readonly HEIGHT: number = 8;

    public static readonly PLAYER_ZERO_TERRITORY: Set<number> = new Set([4, 5, 6, 7]);

    public static readonly PLAYER_ONE_TERRITORY: Set<number> = new Set([0, 1, 2, 3]);

    public static isOnBoard(coord: Coord): boolean {
        return coord.isInRange(MartianChessState.WIDTH, MartianChessState.HEIGHT);
    }

    public static isNotOnBoard(coord: Coord): boolean {
        return MartianChessState.isOnBoard(coord) === false;
    }

    public readonly captured: PlayerMap<MartianChessCapture>;

    public constructor(
        board: Table<MartianChessPiece>,
        turn: number,
        public readonly lastMove: MGPOptional<MartianChessMove> = MGPOptional.empty(),
        public readonly countDown: MGPOptional<number> = MGPOptional.empty(),
        captured?: PlayerMap<MartianChessCapture>,
    ) {
        super(board, turn);
        if (captured == null) {
            captured = PlayerMap.ofValues(MartianChessCapture.of([]), MartianChessCapture.of([]));
        }
        captured.makeImmutable();
        this.captured = captured;
    }

    public override withBoardAndTurn(board: Table<MartianChessPiece>, turn: number): MartianChessState {
        return new MartianChessState(board, turn, this.lastMove, this.countDown, this.captured);
    }


    public withLastMove(lastMove: MGPOptional<MartianChessMove>): MartianChessState {
        return new MartianChessState(this.board, this.turn, lastMove, this.countDown, this.captured);
    }

    public withCountDown(countDown: MGPOptional<number>): MartianChessState {
        return new MartianChessState(this.board, this.turn, this.lastMove, countDown, this.captured);
    }

    public withCaptured(captured: PlayerMap<MartianChessCapture>): MartianChessState {
        return new MartianChessState(this.board, this.turn, this.lastMove, this.countDown, captured);
    }

    public getPlayerTerritory(player: Player): Set<number> {
        if (player === Player.ZERO) {
            return MartianChessState.PLAYER_ZERO_TERRITORY;
        } else {
            return MartianChessState.PLAYER_ONE_TERRITORY;
        }
    }

    public isTherePieceOnPlayerSide(piece: MartianChessPiece): boolean {
        const currentPlayer: Player = this.getCurrentPlayer();
        const playerTerritory: Set<number> = this.getPlayerTerritory(currentPlayer);
        for (const y of playerTerritory) {
            for (let x: number = 0; x < MartianChessState.WIDTH; x++) {
                if (this.getPieceAtXY(x, y) === piece) {
                    return true;
                }
            }
        }
        return false;
    }

    public getScoreOf(player: Player): number {
        return this.captured.get(player).toValue();
    }

    public getEmptyTerritory(): MGPOptional<Player> {
        if (this.isTerritoryEmpty(Player.ZERO)) {
            return MGPOptional.of(Player.ZERO);
        } else if (this.isTerritoryEmpty(Player.ONE)) {
            return MGPOptional.of(Player.ONE);
        } else {
            return MGPOptional.empty();
        }
    }

    public isTerritoryEmpty(player: Player): boolean {
        const playerTerritory: Set<number> = this.getPlayerTerritory(player);
        for (const y of playerTerritory) {
            for (let x: number = 0; x < MartianChessState.WIDTH; x++) {
                if (this.getPieceAtXY(x, y) !== MartianChessPiece.EMPTY) {
                    return false;
                }
            }
        }
        return true;
    }

    public isInOpponentTerritory(coord: Coord): boolean {
        const opponent: Player = this.getCurrentOpponent();
        const opponentTerritory: Set<number> = this.getPlayerTerritory(opponent);
        return opponentTerritory.contains(coord.y);
    }

    public isInPlayerTerritory(coord: Coord): boolean {
        const player: Player = this.getCurrentPlayer();
        const playerTerritory: Set<number> = this.getPlayerTerritory(player);
        return playerTerritory.contains(coord.y);
    }

    public getCapturesOf(player: Player): [number, number, number] {
        const capture: MartianChessCapture = this.captured.get(player);
        return [
            capture.captures.get(MartianChessPiece.PAWN).getOrElse(0),
            capture.captures.get(MartianChessPiece.DRONE).getOrElse(0),
            capture.captures.get(MartianChessPiece.QUEEN).getOrElse(0),
        ];
    }
}
