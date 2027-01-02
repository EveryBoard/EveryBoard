/* eslint-disable max-lines-per-function */
import { PlayerNumberMap } from '../../../../jscaip/PlayerNumberMap';
import { MancalaConfig } from '../../common/MancalaConfig';
import { MancalaMove } from '../../common/MancalaMove';
import { MancalaNode } from '../../common/MancalaRules';
import { MancalaState } from '../../common/MancalaState';
import { KalahMoveGenerator } from '../KalahMoveGenerator';
import { KalahRules } from '../KalahRules';

describe('KalahMoveGenerator', () => {

    let moveGenerator: KalahMoveGenerator;
    const defaultConfig: MancalaConfig = KalahRules.get().getDefaultRulesConfig();

    beforeEach(() => {
        moveGenerator = new KalahMoveGenerator();
    });

    it('should have all move options', () => {
        // Given an initial node
        const initialState: MancalaState = KalahRules.get().getInitialState(defaultConfig);
        const node: MancalaNode = MancalaNode.root(initialState);

        // When listing the moves
        const moves: MancalaMove[] = moveGenerator.getListMoves(node, defaultConfig);

        // Then there should be 5 moves of one sub-moves, and 5 moves of two sub-moves
        expect(moves.length).toBe(10);
    });

    it('Given a state where possible moves must end in Kalah', () => {
        // Given a state with possible moves
        const state: MancalaState = new MancalaState([
            [5, 2, 3, 2, 1, 2],
            [1, 0, 0, 0, 0, 0],
        ], 24, PlayerNumberMap.of(13, 20));
        const node: MancalaNode = MancalaNode.root(state);

        // When listing the moves
        const moves: MancalaMove[] = moveGenerator.getListMoves(node, defaultConfig);

        // Then there should be those moves
        expect(moves.length).toBe(1);
    });

    it('should include several rows when present', () => {
        // Given a config with several rows and a state with possible moves in each of these rows
        const customConfig: MancalaConfig = {
            ...defaultConfig,
            numberOfRows: 2,
        };
        const state: MancalaState = new MancalaState([
            [5, 2, 3, 2, 1, 2],
            [5, 2, 3, 2, 1, 2],
            [0, 1, 0, 0, 0, 0],
            [0, 1, 0, 0, 0, 0],
        ], 24, PlayerNumberMap.of(13, 20));
        const node: MancalaNode = MancalaNode.root(state);

        // When listing the moves
        const moves: MancalaMove[] = moveGenerator.getListMoves(node, customConfig);

        // Then there should be those moves
        expect(moves.length).toBe(2);
    });

});
