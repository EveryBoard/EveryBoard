import { FourStatePiece } from '../../jscaip/FourStatePiece';
import { Direction } from '../../jscaip/direction/Direction';
import { FourStatePieceGameStateWithTable } from '../../jscaip/state/FourStatePieceGameStateWithTable';
import { TopologicGameStateWithTable } from '../../jscaip/state/TopologicGameStateWithTable';

export type ConnectSixState = TopologicGameStateWithTable<
    FourStatePieceGameStateWithTable,
    FourStatePiece,
    Direction
>;
