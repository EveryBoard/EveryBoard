import { Utils } from '@everyboard/lib';

import { BoardValue } from '../AI/BoardValue';
import { EightDirectionNInARowHelper } from '../EightDirectionNInARowHelper';
import { GameStatus } from '../GameStatus';
import { PlayerOrNone } from '../Player';
import { Table } from '../TableUtils';
import { PlayerOrNoneGameStateWithTable } from '../state/PlayerOrNoneGameStateWithTable';

const _: PlayerOrNone = PlayerOrNone.NONE;
const O: PlayerOrNone = PlayerOrNone.ZERO;
const X: PlayerOrNone = PlayerOrNone.ONE;

class AbstractState extends PlayerOrNoneGameStateWithTable<AbstractState> {

    protected override withBoardAndTurn(board: Table<PlayerOrNone>, turn: number): AbstractState {
        return new AbstractState(board, turn);
    }

}

describe('EightDirection N In A Row Helper', () => {

    it('should count exactly one victory', () => {
        // Given a board with a victory
        const helper: EightDirectionNInARowHelper<PlayerOrNone> = new EightDirectionNInARowHelper(Utils.identity, 4);

        // When asking it the board value of a board with a victory
        const board: Table<PlayerOrNone> = [
            [_, O, _, _],
            [_, _, _, _],
            [_, _, _, _],
            [X, X, X, X],
        ];
        const state: AbstractState = new AbstractState(board, 0);

        // When calling getBoardValue
        const boardValue: BoardValue = helper.getBoardValue(state);

        // Then the value should be victory for player 1
        expect(boardValue).toEqual(GameStatus.ONE_WON.toBoardValue());
    });

});
