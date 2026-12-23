import { MGPOptional } from '@everyboard/lib';

import { Coord } from '../../jscaip/Coord';
import { Player, PlayerOrNone } from '../../jscaip/Player';
import { PlayerMap } from '../../jscaip/PlayerMap';
import { Table } from '../../jscaip/TableUtils';
import { PlayerOrNoneGameStateWithTable } from '../../jscaip/state/PlayerOrNoneGameStateWithTable';

export class QuebecCastlesState extends PlayerOrNoneGameStateWithTable<QuebecCastlesState> {

    public constructor(
        board: Table<PlayerOrNone>,
        turn: number,
        public readonly castles: PlayerMap<MGPOptional<Coord>>,
    ) {
        super(board, turn);
        this.castles.makeImmutable();
    }

    protected override withBoardAndTurn(board: Table<PlayerOrNone>, turn: number): QuebecCastlesState {
        return new QuebecCastlesState(board, turn, this.castles);
    }

    public isCastleAt(coord: Coord): boolean {
        const castleZero: MGPOptional<Coord> = this.castles.get(Player.ZERO);
        const castleOne: MGPOptional<Coord> = this.castles.get(Player.ONE);
        return castleZero.equalsValue(coord) ||
               castleOne.equalsValue(coord);
    }

}
