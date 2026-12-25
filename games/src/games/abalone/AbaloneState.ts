import { FourStatePiece } from '../../jscaip/FourStatePiece';
import { PlayerOrNone } from '../../jscaip/Player';
import { PlayerNumberMap } from '../../jscaip/PlayerMap';
import { Table } from '../../jscaip/TableUtils';
import { AbstractFourStatePieceGameStateWithTable } from '../../jscaip/state/FourStatePieceGameStateWithTable';

export class AbaloneState extends AbstractFourStatePieceGameStateWithTable<AbaloneState> {

    public getScores(): PlayerNumberMap {
        const scores: PlayerNumberMap = PlayerNumberMap.of(14, 14);
        for (const coordAndContent of this.getCoordsAndContents()) {
            const owner: PlayerOrNone = coordAndContent.content.getPlayer();
            if (owner.isPlayer()) {
                scores.add(owner.getOpponent(), -1);
            }
        }
        return scores;
    }

    protected override withBoardAndTurn(board: Table<FourStatePiece>, turn: number): AbaloneState {
        return new AbaloneState(board, turn);
    }

}
