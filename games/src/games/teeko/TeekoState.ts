import { PlayerOrNone } from '../../jscaip/Player';
import { Table } from '../../jscaip/TableUtils';
import { PlayerOrNoneGameStateWithTable } from '../../jscaip/state/PlayerOrNoneGameStateWithTable';

export class TeekoState extends PlayerOrNoneGameStateWithTable<TeekoState> {

    public static readonly WIDTH: number = 5;

    public override withBoardAndTurn(board: Table<PlayerOrNone>, turn: number): TeekoState {
        return new TeekoState(board, turn);
    }

    public isInDropPhase(): boolean {
        return this.turn < 8;
    }

}
