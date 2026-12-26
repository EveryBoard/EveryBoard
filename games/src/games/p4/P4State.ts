import { PlayerOrNone } from '../../jscaip/Player';
import { Table } from '../../jscaip/TableUtils';
import { PlayerOrNoneGameStateWithTable } from '../../jscaip/state/PlayerOrNoneGameStateWithTable';

export class P4State extends PlayerOrNoneGameStateWithTable<P4State> {

    protected override withBoardAndTurn(board: Table<PlayerOrNone>, turn: number): P4State {
        return new P4State(board, turn);
    }

}
