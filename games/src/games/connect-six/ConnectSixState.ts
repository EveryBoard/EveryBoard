import { PlayerOrNone } from '../../jscaip/Player';
import { Table } from '../../jscaip/TableUtils';
import { PlayerOrNoneGameStateWithTable } from '../../jscaip/state/PlayerOrNoneGameStateWithTable';

export class ConnectSixState extends PlayerOrNoneGameStateWithTable<ConnectSixState> {

    protected override withBoardAndTurn(board: Table<PlayerOrNone>, turn: number): ConnectSixState {
        return new ConnectSixState(board, turn);
    }

}
