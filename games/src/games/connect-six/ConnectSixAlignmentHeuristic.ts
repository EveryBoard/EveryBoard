import { BoardValue } from '../../jscaip/AI/BoardValue';
import { Heuristic } from '../../jscaip/AI/Heuristic';
import { ConnectSixMove } from '../connect-six/ConnectSixMove';

import { ConnectSixConfig, ConnectSixNode, ConnectSixRules } from './ConnectSixRules';
import { ConnectSixState } from './ConnectSixState';

export class ConnectSixAlignmentHeuristic
    extends Heuristic<ConnectSixMove, ConnectSixState, BoardValue, ConnectSixConfig>
{

    public getBoardValue(node: ConnectSixNode, config: ConnectSixConfig): BoardValue {
        return ConnectSixRules.getHelper(config).getBoardValue(node.gameState.gameStateWithTable);
    }

}
