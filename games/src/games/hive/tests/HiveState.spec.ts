import { Coord } from '../../../jscaip/Coord';
import { Player } from '../../../jscaip/Player';
import { HivePiece, HivePieceStack } from '../HivePiece';
import { HiveState } from '../HiveState';

describe('HiveState', () => {

    it('should only store queen locations for queens on the board', () => {
        // Given a state with a queen bee, stored into the state through queenBooLocation
        const queen: HivePiece = new HivePiece(Player.ZERO, 'QueenBee');
        const coord: Coord = new Coord(0, 0);
        const state: HiveState = HiveState.fromRepresentation([[[queen]]], 1);

        expect(state.queenBees.getKeyList()).toEqual([Player.ZERO]);
        expect(state.queenBeeLocation(Player.ZERO).get()).toEqual(coord);
        expect(state.queenBeeLocation(Player.ONE).isAbsent()).toBeTrue();

        // When removing the queen bee from the state
        const updatedState: HiveState = state.update()
            .setAt(coord, HivePieceStack.EMPTY)
            .increaseTurnAndFinalizeUpdate();

        // Then the queen bee is removed properly
        expect(updatedState.queenBees.getKeyList()).toEqual([]);
        expect(updatedState.queenBeeLocation(Player.ZERO).isAbsent()).toBeTrue();
        expect(state.queenBeeLocation(Player.ZERO).get()).toEqual(coord); // and the previous one was not modified
    });
});
