/* eslint-disable max-lines-per-function */
import { Coord } from '../../../jscaip/Coord';
import { FourStatePiece } from '../../../jscaip/FourStatePiece';
import { RectangularBoardShape } from '../../../jscaip/board-shape/RectangularBoardShape';
import { TopologicBoardShape } from '../../../jscaip/board-shape/TopologicBoardShape';
import { ToricBoardShape } from '../../../jscaip/board-shape/ToricBoardShape';
import { Direction } from '../../../jscaip/direction/Direction';
import { GameStateWithTable } from '../../../jscaip/state/GameStateWithTable';
import { TopologicGameState } from '../../../jscaip/state/TopologicGameState';
import { TopologicGameStateWithTable } from '../../../jscaip/state/TopologicGameStateWithTable';
import { EightDirectionSquareTopology } from '../../../jscaip/topology/EightDirectionSquareTopology';
import { ConnectSixMove } from '../ConnectSixMove';
import { ConnectSixMoveGenerator } from '../ConnectSixMoveGenerator';
import { ConnectSixConfig, ConnectSixNode, ConnectSixRules } from '../ConnectSixRules';

fdescribe('ConnectSixMoveGenerator', () => {

    let moveGenerator: ConnectSixMoveGenerator;

    const _: FourStatePiece = FourStatePiece.EMPTY;
    const O: FourStatePiece = FourStatePiece.ZERO;
    const X: FourStatePiece = FourStatePiece.ONE;

    const defaultConfig: ConnectSixConfig = ConnectSixRules.get().getDefaultRulesConfig();
    const defaultTopology: EightDirectionSquareTopology = new EightDirectionSquareTopology();
    const defaultShape: TopologicBoardShape<Direction> = new RectangularBoardShape(
        defaultConfig.boardSize,
        defaultConfig.boardSize,
        defaultTopology,
    );
    const toricShape: TopologicBoardShape<Direction> = new ToricBoardShape(
        defaultConfig.boardSize,
        defaultConfig.boardSize,
        defaultTopology,
    );
    beforeEach(() => {
        moveGenerator = new ConnectSixMoveGenerator(ConnectSixRules.get());
    });

    it('should propose only one move at first turn (square config)', () => {
        // Given the initial node
        const width: number = defaultConfig.boardSize;
        const height: number = defaultConfig.boardSize;
        const state: TopologicGameState<FourStatePiece, Direction> =
            ConnectSixRules.get().getInitialState(defaultConfig);
        const node: ConnectSixNode = new ConnectSixNode(state);

        // When listing the moves
        const moves: ConnectSixMove[] = moveGenerator.getListMoves(node, defaultConfig);

        // Then it should only include the center of the board
        const cx: number = Math.floor(width/2);
        const cy: number = Math.floor(height/2);
        expect(moves.length).toBe(1);
        expect(moves[0]).toEqual(ConnectSixMove.of([new Coord(cx, cy)]));
    });

    it('should count all possible moves including only neighboring-coord', () => {
        // Given a board with 36 possibles combinations of immediate neighbors
        // With the firsts being neighbors of a piece on board
        const gameState: GameStateWithTable<FourStatePiece> =
            new GameStateWithTable<FourStatePiece>(
                [
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, O, O, O, O, O, _, _, _, _, _, _, _, _, _, _, _, _],
                ],
                3,
            );
        const state: TopologicGameState<FourStatePiece, Direction> = new TopologicGameStateWithTable(
            defaultTopology,
            defaultShape,
            gameState,
        );
        const node: ConnectSixNode = new ConnectSixNode(state);

        // When listing the moves
        const moves: ConnectSixMove[] = moveGenerator.getListMoves(node, defaultConfig);

        // Then the answer should be 65
        expect(moves.length).toBe(65);
    });

    it('should count all possible moves including only neighboring-coord (but also toric one when needed)', () => {
        // Given a custom toric config and two state with the same config
        // one seemlingly in the corner, one seemingly in the center
        const customConfig: ConnectSixConfig = {
            ...defaultConfig,
            shape: 'TORIC',
        };
        const centeredGameState: GameStateWithTable<FourStatePiece> =
            new GameStateWithTable<FourStatePiece>(
                [
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, O, O, O, O, O, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                ],
                3,
            );
        const centeredState: TopologicGameState<FourStatePiece, Direction> = new TopologicGameStateWithTable(
            defaultTopology,
            toricShape,
            centeredGameState,
        );
        const centeredNode: ConnectSixNode = new ConnectSixNode(centeredState);

        const corneredGameState: GameStateWithTable<FourStatePiece> =
            new GameStateWithTable<FourStatePiece>(
                [
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                    [O, O, O, O, O, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                ],
                3,
            );
        const corneredState: TopologicGameState<FourStatePiece, Direction> = new TopologicGameStateWithTable(
            defaultTopology,
            toricShape,
            corneredGameState,
        );
        const corneredNode: ConnectSixNode = new ConnectSixNode(corneredState);

        // When listing the moves on both
        const centeredMoves: ConnectSixMove[] = moveGenerator.getListMoves(centeredNode, customConfig);
        const corneredMoves: ConnectSixMove[] = moveGenerator.getListMoves(corneredNode, customConfig);

        // Then the answer should be the same
        expect(centeredMoves.length).toBe(corneredMoves.length);
    });

    fit('should provide final move when lesser amount of disponible coords', () => {
        // Given a custom config where last turn cannot contain config.dropAfterFirstTurn
        const customConfig: ConnectSixConfig = {
            ...defaultConfig,
            boardSize: 3,
            dropAfterFirstTurn: 3,
        };
        const smallToricShape: TopologicBoardShape<Direction> = new ToricBoardShape(3, 3, defaultTopology);
        const gameState: GameStateWithTable<FourStatePiece> =
            new GameStateWithTable<FourStatePiece>(
                [
                    [O, X, X],
                    [_, _, X],
                    [O, O, O],
                ],
                3,
            );
        const state: TopologicGameState<FourStatePiece, Direction> = new TopologicGameStateWithTable(
            defaultTopology,
            smallToricShape,
            gameState,
        );
        const node: ConnectSixNode = new ConnectSixNode(state);

        // When listing the moves
        const moves: ConnectSixMove[] = moveGenerator.getListMoves(node, customConfig);

        // There should be one, of the correct size
        expect(moves.length).toBe(1);
        expect(moves[0].equals(
            ConnectSixMove.of([
                new Coord(0, 1),
                new Coord(1, 1),
            ]),
        )).toBeTrue();
    });

});
