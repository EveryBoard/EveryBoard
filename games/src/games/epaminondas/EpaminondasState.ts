import { Player, PlayerOrNone } from '../../jscaip/Player';
import { Table } from '../../jscaip/TableUtils';
import { PlayerOrNoneGameStateWithTable } from '../../jscaip/state/PlayerOrNoneGameStateWithTable';

export class EpaminondasState extends PlayerOrNoneGameStateWithTable<EpaminondasState> {

    public doesOwnPiece(player: Player): boolean {
        for (const coordAndContent of this.getCoordsAndContents()) {
            if (coordAndContent.content === player) {
                return true;
            }
        }
        return false;
    }

    protected override withBoardAndTurn(board: Table<PlayerOrNone>, turn: number): EpaminondasState {
        return new EpaminondasState(board, turn);
    }

}
