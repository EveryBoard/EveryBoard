import { BoardValue } from '../../jscaip/AI/BoardValue';
import { Heuristic } from '../../jscaip/AI/Heuristic';
import { FourStatePiece } from '../../jscaip/FourStatePiece';
import { Direction } from '../../jscaip/direction/Direction';
import { TopologicGameState } from '../../jscaip/state/TopologicGameState';
import { ConnectSixMove } from '../connect-six/ConnectSixMove';

import { ConnectSixConfig, ConnectSixNode, ConnectSixRules } from './ConnectSixRules';

export class ConnectSixAlignmentHeuristic
    extends Heuristic<ConnectSixMove, TopologicGameState<FourStatePiece, Direction>, BoardValue, ConnectSixConfig>
{

    public getBoardValue(node: ConnectSixNode, config: ConnectSixConfig): BoardValue {
        return ConnectSixRules.getHelper(config).getBoardValue(node.gameState);
    }

}
