/* eslint-disable max-lines-per-function */
import { MGPOptional } from '@everyboard/lib';

import { HeuristicUtils } from '../../../jscaip/AI/tests/HeuristicUtils.spec';
import { FourStatePiece } from '../../../jscaip/FourStatePiece';
import { Player } from '../../../jscaip/Player';
import { RectangularBoardShape } from '../../../jscaip/board-shape/RectangularBoardShape';
import { TopologicBoardShape } from '../../../jscaip/board-shape/TopologicBoardShape';
import { Direction } from '../../../jscaip/direction/Direction';
import { GameStateWithTable } from '../../../jscaip/state/GameStateWithTable';
import { TopologicGameState } from '../../../jscaip/state/TopologicGameState';
import { TopologicGameStateWithTable } from '../../../jscaip/state/TopologicGameStateWithTable';
import { EightDirectionSquareTopology } from '../../../jscaip/topology/EightDirectionSquareTopology';
import { ConnectSixAlignmentHeuristic } from '../ConnectSixAlignmentHeuristic';
import { ConnectSixConfig, ConnectSixRules } from '../ConnectSixRules';

describe('ConnectSixAlignmentHeuristic', () => {

    let heuristic: ConnectSixAlignmentHeuristic;

    const defaultTopology: EightDirectionSquareTopology = new EightDirectionSquareTopology();
    const defaultConfig: ConnectSixConfig = ConnectSixRules.get().getDefaultRulesConfig();
    const defaultShape: TopologicBoardShape<Direction> = new RectangularBoardShape(
        defaultConfig.boardSize,
        defaultConfig.boardSize,
        defaultTopology,
    );
    const _: FourStatePiece = FourStatePiece.EMPTY;
    const O: FourStatePiece = FourStatePiece.ZERO;

    beforeEach(() => {
        heuristic = new ConnectSixAlignmentHeuristic();
    });

    it('should prefer higher alignment to lower', () => {
        // Given a weaker state where Player.ZERO has few possible alignment
        const weakerGameState: GameStateWithTable<FourStatePiece> =
            new GameStateWithTable<FourStatePiece>([
                [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, O],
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
            ], 1);
        const weakerState: TopologicGameState<FourStatePiece, Direction> = new TopologicGameStateWithTable(
            defaultTopology,
            defaultShape,
            weakerGameState,
        );
        // and a stronger state where Player.ZERO has more possible alignement
        const strongerGameState: GameStateWithTable<FourStatePiece> =
            new GameStateWithTable<FourStatePiece>([
                [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                [_, _, _, _, _, _, _, _, O, _, _, _, _, _, _, _, _, _, _],
                [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
                [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
            ], 1);
        const strongerState: TopologicGameState<FourStatePiece, Direction> = new TopologicGameStateWithTable(
            defaultTopology,
            defaultShape,
            strongerGameState,
        );
        // When comparing them
        // Then stronger state should be prefered
        HeuristicUtils.expectSecondStateToBeBetterThanFirstFor(
            heuristic,
            weakerState,
            MGPOptional.empty(),
            strongerState,
            MGPOptional.empty(),
            Player.ZERO,
            defaultConfig,
        );
    });

});
