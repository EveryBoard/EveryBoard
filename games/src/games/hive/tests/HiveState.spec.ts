import { Coord } from '../../../jscaip/Coord';
import { Player } from '../../../jscaip/Player';
import { HivePiece, HivePieceStack } from '../HivePiece';
import { HiveState } from '../HiveState';

describe('HiveState', () => {

    it('should only store queen locations for queens on the board', () => {
        const queen: HivePiece = new HivePiece(Player.ZERO, 'QueenBee');
        const coord: Coord = new Coord(0, 0);
        const state: HiveState = HiveState.fromRepresentation([[[queen]]], 1);

        expect(state.queenBees.getKeyList()).toEqual([Player.ZERO]);
        expect(state.queenBeeLocation(Player.ZERO).get()).toEqual(coord);
        expect(state.queenBeeLocation(Player.ONE).isAbsent()).toBeTrue();

        const updatedState: HiveState = state.update()
            .setAt(coord, HivePieceStack.EMPTY)
            .increaseTurnAndFinalizeUpdate();

        expect(updatedState.queenBees.getKeyList()).toEqual([]);
        expect(state.queenBeeLocation(Player.ZERO).get()).toEqual(coord);
    });
});
