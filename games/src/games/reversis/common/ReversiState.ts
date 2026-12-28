import { Coord } from '../../../jscaip/Coord';
import { Player, PlayerOrNone } from '../../../jscaip/Player';
import { PlayerNumberMap } from '../../../jscaip/PlayerNumberMap';
import { Table } from '../../../jscaip/TableUtils';
import { PlayerOrNoneGameStateWithTable } from '../../../jscaip/state/PlayerOrNoneGameStateWithTable';

export class ReversiState extends PlayerOrNoneGameStateWithTable<ReversiState> {

    protected override withBoardAndTurn(board: Table<PlayerOrNone>, turn: number): ReversiState {
        return new ReversiState(board, turn);
    }

    public getNeighboringPawnLike(searchedValue: Player, center: Coord): Coord[] {
        let coord: Coord;
        const result: Coord[] = [];
        for (let ny: number = -1; ny < 2; ny++) {
            for (let nx: number = -1; nx < 2; nx++) {
                coord = new Coord(center.x + nx, center.y + ny);
                if (this.isOnBoard(coord)) {
                    if (this.board[coord.y][coord.x] === searchedValue) {
                        result.push(coord);
                    }
                }
            }
        }
        return result;
    }

    public countScore(): PlayerNumberMap {
        const scores: PlayerNumberMap = PlayerNumberMap.of(0, 0);
        for (const coordAndContent of this.getPlayerCoordsAndContent()) {
            const spaceOwner: Player = coordAndContent.content;
            scores.add(spaceOwner, 1);
        }
        return scores;
    }

}
