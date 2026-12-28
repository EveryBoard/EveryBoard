import { FourStatePiece } from '../../jscaip/FourStatePiece';
import { Table } from '../../jscaip/TableUtils';
import { FourStatePieceTriangularGameState } from '../../jscaip/state/TriangularGameState';

export class SaharaState extends FourStatePieceTriangularGameState<SaharaState> {

    protected override withBoardAndTurn(board: Table<FourStatePiece>, turn: number): SaharaState {
        return new SaharaState(board, turn);
    }

}
