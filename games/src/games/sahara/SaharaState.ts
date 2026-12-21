import { FourStatePiece } from '../../jscaip/FourStatePiece';
import { Table } from '../../jscaip/TableUtils';
import { FourStatePieceTriangularGameState } from '../../jscaip/state/TriangularGameState';

export class SaharaState extends FourStatePieceTriangularGameState<SaharaState> {

    protected override withBoardAndTurn(board: Table<FourStatePiece>): SaharaState {
        return new SaharaState(board, this.turn);
    }

}
