/* eslint-disable max-lines-per-function */
import { BoardValue } from '../../../jscaip/AI/BoardValue';
import { HeuristicUtils } from '../../../jscaip/AI/tests/HeuristicUtils.spec';
import { Coord } from '../../../jscaip/Coord';
import { Player, PlayerOrNone } from '../../../jscaip/Player';
import { Table } from '../../../jscaip/TableUtils';
import { Vector } from '../../../jscaip/Vector';
import { SixHeuristic } from '../SixHeuristic';
import { SixMove } from '../SixMove';
import { SixConfig, SixNode, SixRules } from '../SixRules';
import { SixState } from '../SixState';

const O: PlayerOrNone = Player.ZERO;
const X: PlayerOrNone = Player.ONE;
const _: PlayerOrNone = PlayerOrNone.NONE;

describe('SixHeuristic', () => {

    let heuristic: SixHeuristic;
    const defaultConfig: SixConfig = SixRules.get().getDefaultRulesConfig();

    beforeEach(() => {
        heuristic = new SixHeuristic();
    });

    describe('pre-victories', () => {

        it('should only count one preVictory when one coord is a forcing move for two lines', () => {
            // Given a node with two pre-victories
            const previousBoard: Table<PlayerOrNone> = [
                [_, _, X, X, _, X],
                [_, X, O, _, O, _],
                [_, X, O, O, _, _],
                [_, X, _, X, _, O],
                [_, O, O, X, O, X],
                [O, _, O, O, X, X],
            ];
            const previousState: SixState = SixState.ofRepresentation(previousBoard, 20, new Vector(-5, -3));
            const move: SixMove = SixMove.ofDrop(new Coord(-3, 0));
            const state: SixState = SixState.ofRepresentation([
                [_, _, X, X, _, X],
                [_, X, O, _, O, _],
                [_, X, O, O, _, _],
                [_, X, O, X, _, O],
                [_, O, O, X, O, X],
                [O, _, O, O, X, X],
            ], 21, new Vector(-5, -3));
            const node: SixNode = SixNode.child(state, SixNode.root(previousState), move);

            // When evaluating its value
            const boardValue: BoardValue = heuristic.getBoardValue(node, defaultConfig);

            // Then that value should be a pre-victory
            expect(boardValue.metrics).toEqual([BoardValue.getPreVictoryValueOf(Player.ZERO)]);
        });

        it('should know that 5 pieces aligned with two empty extension mean PRE_VICTORY', () => {
            const board: Table<PlayerOrNone> = [
                [X, X, X, X, X],
            ];
            const state: SixState = SixState.ofRepresentation(board, 2);
            const previousMove: SixMove = SixMove.ofDrop(new Coord(0, 0));
            const previousBoard: Table<PlayerOrNone> = [
                [_, X, X, X, X],
            ];
            const previousState: SixState = SixState.ofRepresentation(previousBoard, 1);
            const node: SixNode = SixNode.child(state, SixNode.root(previousState), previousMove);
            HeuristicUtils.expectNodeToBePreVictory(
                node,
                Player.ONE,
                [heuristic],
                defaultConfig,
            );
        });

        it('should know that full-bowtie aligned with two empty extension mean PRE_VICTORY', () => {
            const board: Table<PlayerOrNone> = [
                [_, O, O, O],
                [O, O, O, X],
                [O, X, X, X],
                [O, X, X, _],

            ];
            const state: SixState = SixState.ofRepresentation(board, 2);
            const previousMove: SixMove = SixMove.ofDrop(new Coord(2, 2));
            const previousBoard: Table<PlayerOrNone> = [
                [_, O, O, O],
                [O, O, O, X],
                [O, X, _, X],
                [O, X, X, _],
            ];
            const previousState: SixState = SixState.ofRepresentation(previousBoard, 1);
            const node: SixNode = SixNode.child(state, SixNode.root(previousState), previousMove);
            HeuristicUtils.expectNodeToBePreVictory(
                node,
                Player.ONE,
                [heuristic],
                defaultConfig,
            );
        });

    });

    describe('4 pieces aligned is better than 3 pieces aligned', () => {

        it('should be true with lines', () => {
            const move: SixMove = SixMove.ofDrop(new Coord(1, 1));
            const weakerState: SixState = SixState.ofRepresentation([
                [O, O, _, _, _],
                [X, X, X, _, _],
                [O, O, _, _, _],
            ], 7);
            const strongerState: SixState = SixState.ofRepresentation([
                [O, O, _, _, _],
                [X, X, X, X, _],
                [O, O, _, _, _],
            ], 7);
            const weakerPreviousState: SixState = SixState.ofRepresentation([
                [O, O, _, _, _],
                [X, _, X, _, _],
                [O, O, _, _, _],
            ], 6);
            const strongerPreviousState: SixState = SixState.ofRepresentation([
                [O, O, _, _, _],
                [X, _, X, X, _],
                [O, O, _, _, _],
            ], 6);
            HeuristicUtils.expectSecondNodeToBeBetterThanFirstFor(
                heuristic,
                SixNode.child(weakerState, SixNode.root(weakerPreviousState), move),
                SixNode.child(strongerState, SixNode.root(strongerPreviousState), move),
                Player.ONE,
                defaultConfig,
            );
        });

        it('should be true with triangle', () => {
            const move: SixMove = SixMove.ofDrop(new Coord(0, 3));
            const weakerPreviousState: SixState = SixState.ofRepresentation([
                [O, O, X, O, X],
                [X, _, _, O, _],
                [X, _, O, _, _],
            ], 7);
            const strongerPreviousState: SixState = SixState.ofRepresentation([
                [O, O, X, O, _],
                [X, _, X, O, _],
                [X, _, O, _, _],
            ], 7);
            const weakerState: SixState = SixState.ofRepresentation([
                [O, O, X, O, X],
                [X, _, _, O, _],
                [X, _, O, _, _],
                [X, _, _, _, _],
            ], 8);
            const strongerState: SixState = SixState.ofRepresentation([
                [O, O, X, O, _],
                [X, _, X, O, _],
                [X, _, O, _, _],
                [X, _, _, _, _],
            ], 8);
            HeuristicUtils.expectSecondNodeToBeBetterThanFirstFor(
                heuristic,
                SixNode.child(weakerState, SixNode.root(weakerPreviousState), move),
                SixNode.child(strongerState, SixNode.root(strongerPreviousState), move),
                Player.ONE,
                defaultConfig,
            );
        });

        it('should be true with circle', () => {
            const move: SixMove = SixMove.ofDrop(new Coord(2, 1));
            const weakerState: SixState = SixState.ofRepresentation([
                [_, X, X],
                [_, O, X],
                [_, _, _],
            ], 7);
            const strongerState: SixState = SixState.ofRepresentation([
                [_, X, X],
                [_, O, X],
                [_, X, _],
            ], 7);
            const weakerPreviousState: SixState = SixState.ofRepresentation([
                [_, X, X],
                [_, O, _],
                [_, _, _],
            ], 6);
            const strongerPreviousState: SixState = SixState.ofRepresentation([
                [_, X, X],
                [_, O, _],
                [_, X, _],
            ], 6);
            HeuristicUtils.expectSecondNodeToBeBetterThanFirstFor(
                heuristic,
                SixNode.child(weakerState, SixNode.root(weakerPreviousState), move),
                SixNode.child(strongerState, SixNode.root(strongerPreviousState), move),
                Player.ONE,
                defaultConfig,
            );
        });

    });

    describe('4 pieces aligned with two spaces should be better than 4 aligned with two opponents', () => {

        it('should be true with lines', () => {
            const move: SixMove = SixMove.ofDrop(new Coord(1, 1));
            const weakerState: SixState = SixState.ofRepresentation([
                [O, O, O, O, O, O],
                [O, X, X, X, X, O],
                [O, O, O, O, O, O],
            ], 7);
            const strongerState: SixState = SixState.ofRepresentation([
                [O, O, O, O, O, O],
                [_, X, X, X, X, _],
                [O, O, O, O, O, O],
            ], 7);
            const weakerPreviousState: SixState = SixState.ofRepresentation([
                [O, O, O, O, O, O],
                [O, _, X, X, X, O],
                [O, O, O, O, O, O],
            ], 6);
            const strongerPreviousState: SixState = SixState.ofRepresentation([
                [O, O, O, O, O, O],
                [_, _, X, X, X, _],
                [O, O, O, O, O, O],
            ], 6);
            HeuristicUtils.expectSecondNodeToBeBetterThanFirstFor(
                heuristic,
                SixNode.child(weakerState, SixNode.root(weakerPreviousState), move),
                SixNode.child(strongerState, SixNode.root(strongerPreviousState), move),
                Player.ONE,
                defaultConfig,
            );
        });

    });

    it('Score after 40th turn should be a subtraction of the number of piece', () => {
        const state: SixState = SixState.ofRepresentation([
            [X, X, X, X, O, O, O, O, O],
            [X, X, X, X, O, O, O, O, O],
        ], 40);
        const node: SixNode = SixNode.root(state);
        expect(heuristic.getBoardValue(node, defaultConfig).metrics).toEqual([2 * Player.ZERO.getScoreModifier()]);
    });

    describe('Custom Config', () => {

        it('score after N-th turn should be a subtraction of the number of piece', () => {
            // Given a board in second phase
            // and a config with shorter phase
            const state: SixState = SixState.ofRepresentation([
                [X, X, X, X, O, O, O, O, O],
                [X, X, X, X, O, O, O, O, O],
            ], 20);
            const customConfig: SixConfig = {
                ...defaultConfig,
                piecesPerPlayer: 10,
            };
            const node: SixNode = SixNode.root(state);

            // When evaluating its board value
            const boardValue: BoardValue = heuristic.getBoardValue(node, customConfig);

            // Then it should be the difference of pieces between two player
            expect(boardValue.metrics).toEqual([2 * Player.ZERO.getScoreModifier()]);
        });

    });

});
