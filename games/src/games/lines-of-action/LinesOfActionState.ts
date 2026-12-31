import { Coord } from '../../jscaip/Coord';
import { PlayerOrNone } from '../../jscaip/Player';
import { Table } from '../../jscaip/TableUtils';
import { PlayerOrNoneGameStateWithTable } from '../../jscaip/state/PlayerOrNoneGameStateWithTable';

export class LinesOfActionState extends PlayerOrNoneGameStateWithTable<LinesOfActionState> {

    public static SIZE: number = 8; // board size

    public static isOnBoard(coord: Coord): boolean {
        return coord.isInRange(LinesOfActionState.SIZE, LinesOfActionState.SIZE);
    }

    public override withBoardAndTurn(board: Table<PlayerOrNone>, turn: number): LinesOfActionState {
        return new LinesOfActionState(board, turn);
    }

}
