import { FourStatePiece } from '../../jscaip/FourStatePiece';
import { TopologicBoardShape } from '../../jscaip/board-shape/TopologicBoardShape';
import { Direction } from '../../jscaip/direction/Direction';
import { SimpleGameStateWithTable } from '../../jscaip/state/GameStateWithTable';
import { TopologicGameStateWithTable } from '../../jscaip/state/TopologicGameStateWithTable';
import { Topology } from '../../jscaip/topology/Topology';

export class ConnectSixState extends TopologicGameStateWithTable<FourStatePiece, Direction> {

    public constructor(
        topology: Topology<Direction>,
        boardShape: TopologicBoardShape<Direction>,
        gameStateWithTable: SimpleGameStateWithTable<FourStatePiece>,
    ) {
        super(topology, boardShape, gameStateWithTable);
    }

}
