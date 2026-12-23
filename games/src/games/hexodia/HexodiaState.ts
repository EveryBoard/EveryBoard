import { FourStatePiece } from '../../jscaip/FourStatePiece';
import { Table } from '../../jscaip/TableUtils';
import { FourStatePieceGameStateWithTable } from '../../jscaip/state/FourStatePieceGameStateWithTable';

export class HexodiaState extends FourStatePieceGameStateWithTable<HexodiaState> {

    protected override withBoardAndTurn(board: Table<FourStatePiece>, turn: number): HexodiaState {
        return new HexodiaState(board, turn);
    }

}
