import { Player } from '../../jscaip/Player';
import { PlayerNumberMap } from '../../jscaip/PlayerNumberMap';
import { Table } from '../../jscaip/TableUtils';
import { GameStateWithTable } from '../../jscaip/state/GameStateWithTable';

import { SiamPiece } from './SiamPiece';

export class SiamState extends GameStateWithTable<SiamPiece, SiamState> {

    public override withBoardAndTurn(board: Table<SiamPiece>, turn: number): SiamState {
        return new SiamState(board, turn);
    }

    public countCurrentPlayerPawn(): number {
        const currentPlayer: Player = this.getCurrentPlayer();
        return this.countPlayersPawn().get(currentPlayer);
    }

    public countPlayersPawn(): PlayerNumberMap {
        const counts: PlayerNumberMap = PlayerNumberMap.of(0, 0);
        for (const coordAndContent of this.getCoordsAndContents()) {
            if (coordAndContent.content.getOwner().isPlayer()) {
                counts.add(coordAndContent.content.getOwner() as Player, 1);
            }
        }
        return counts;
    }
}
