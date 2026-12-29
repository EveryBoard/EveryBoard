import { MGPFallible, MGPMap, MGPOptional, MGPValidation, Utils } from '@everyboard/lib';

import { EnumConfig } from '../../config/EnumConfig';
import { NumberConfig } from '../../config/NumberConfig';
import { RulesConfigDescription } from '../../config/RulesConfigDescription';
import { RulesConfigDescriptionLocalizable } from '../../config/RulesConfigDescriptionLocalizable';
import { GameNode } from '../../jscaip/AI/GameNode';
import { Coord, CoordFailure } from '../../jscaip/Coord';
import { FourStatePiece } from '../../jscaip/FourStatePiece';
import { GameStatus } from '../../jscaip/GameStatus';
import { ConfigurableRules } from '../../jscaip/Rules';
import { RulesFailure } from '../../jscaip/RulesFailure';
import { TopologicNInARowHelper } from '../../jscaip/TopologicNInARowHelper';
import { HexagonalBoardShape } from '../../jscaip/board-shape/HexagonalBoardShape';
import { RectangularBoardShape } from '../../jscaip/board-shape/RectangularBoardShape';
import { TopologicBoardShape } from '../../jscaip/board-shape/TopologicBoardShape';
import { ToricBoardShape } from '../../jscaip/board-shape/ToricBoardShape';
import { TriangularBoardShape } from '../../jscaip/board-shape/TriangularBoardShape';
import { Direction } from '../../jscaip/direction/Direction';
import { TopologicGameState } from '../../jscaip/state/TopologicGameState';
import { TopologicGameStateWithTable } from '../../jscaip/state/TopologicGameStateWithTable';
import { Topology } from '../../jscaip/topology/Topology';
import { TopologyID } from '../../jscaip/topology/TopologyID';
import { TopologyMap } from '../../jscaip/topology/TopologyMap';
import { Localized } from '../../utils/LocaleUtils';
import { MGPValidators } from '../../utils/MGPValidator';

import { ConnectSixFailure } from './ConnectSixFailure';
import { ConnectSixMove } from './ConnectSixMove';

export class ConnectSixNode extends GameNode<ConnectSixMove, TopologicGameState<FourStatePiece, Direction>> {}

export const TopologyNames: Record<TopologyID, Localized> = {
    'SQUARE (4)': () => $localize`Square (4)`,
    'SQUARE (8)': () => $localize`Square (8)`,
    'HEXAGONAL': () => $localize`Hexagonal`,
    'TRIANGULAR': () => $localize`Triangular`,
};

export type ShapeID = 'SQUARE' | 'HEXAGONAL' | 'TRIANGULAR' | 'TORIC';

export const Shapes: Record<ShapeID, Localized> = {
    'SQUARE': () => $localize`Square`,
    'HEXAGONAL': () => $localize`Hexagonal`,
    'TRIANGULAR': () => $localize`Triangular`,
    'TORIC': () => $localize`Toric`,
};

export type ConnectSixConfig = {

    n: number;

    dropAfterFirstTurn: number;

    topology: TopologyID;

    shape: ShapeID;

    boardSize: number;

};

type HelperMap = MGPMap<ConnectSixConfig, TopologicNInARowHelper<FourStatePiece, Direction>>;

export class ConnectSixRules extends ConfigurableRules<ConnectSixMove,
                                                     TopologicGameState<FourStatePiece, Direction>,
                                                     ConnectSixConfig>
{
    private static singleton: MGPOptional<ConnectSixRules> = MGPOptional.empty();

    private static readonly helpers: HelperMap = new MGPMap();

    public static readonly RULES_CONFIG_DESCRIPTION: RulesConfigDescription<ConnectSixConfig> =
        new RulesConfigDescription<ConnectSixConfig>({
            name: (): string => $localize`Default`,
            config: {
                n: new NumberConfig(6, () => $localize`N`, MGPValidators.range(3, 10)),
                dropAfterFirstTurn: new NumberConfig(2, () => $localize`Drop after first turn`, MGPValidators.range(2, 10)),
                boardSize: new NumberConfig(19, RulesConfigDescriptionLocalizable.WIDTH, MGPValidators.range(1, 100)),
                topology: new EnumConfig('SQUARE (8)', () => $localize`Space shape`, TopologyNames),
                shape: new EnumConfig('SQUARE', () => $localize`Board shape`, Shapes),
            },
            validators: [
                ConnectSixRules.toricTriangleConfigMustOnlyBeEven,
            ],
        });

    private static toricTriangleConfigMustOnlyBeEven(config: ConnectSixConfig): MGPValidation {
        if (config.shape === 'TORIC' &&
            config.topology === 'TRIANGULAR' &&
            config.boardSize % 2 !== 0
        ) {
            return MGPValidation.failure($localize`Toric board with triangle space should have even width`);
        }
        return MGPValidation.SUCCESS;
    }

    public static get(): ConnectSixRules {
        if (ConnectSixRules.singleton.isAbsent()) {
            ConnectSixRules.singleton = MGPOptional.of(new ConnectSixRules());
        }
        return ConnectSixRules.singleton.get();
    }

    public static getHelper(config: ConnectSixConfig): TopologicNInARowHelper<FourStatePiece, Direction> {
        if (ConnectSixRules.helpers.get(config).isAbsent()) {
            const topology: Topology<Direction> = ConnectSixRules.getTopology(config);
            const shape: TopologicBoardShape<Direction> = ConnectSixRules.getBoardShape(config, topology);
            const helper: TopologicNInARowHelper<FourStatePiece, Direction> =
                new TopologicNInARowHelper<FourStatePiece, Direction>(
                    (piece: FourStatePiece) => piece.getPlayer(),
                    config.n,
                    shape,
                );
            ConnectSixRules.helpers.put(config, helper);
        }
        return ConnectSixRules.helpers.get(config).get();
    }

    // public static readonly CONNECT_SIX_HELPER: TopologicNInARowHelper<PlayerOrNone, ConnectSixState> =
    //     new TopologicNInARowHelper(Utils.identity, 6);

    // public static getVictoriousSpaces(state: ConnectSixState, config: ConnectSixConfig): Coord[] {
    //     return ConnectSixRules.getHelper(config).getVictoriousCoord(state);
    // }

    private static getTopology(config: ConnectSixConfig): Topology<Direction> {
        return TopologyMap.get(config.topology);
    }

    private static getBoardShape(
        config: ConnectSixConfig,
        topology: Topology<Direction>,
    ): TopologicBoardShape<Direction> {
        switch (config.shape) {
            case 'SQUARE':
                return new RectangularBoardShape(config.boardSize, config.boardSize, topology);
            case 'HEXAGONAL':
                return new HexagonalBoardShape(config.boardSize, topology);
            case 'TORIC':
                return new ToricBoardShape(config.boardSize, config.boardSize, topology);
            default:
                Utils.expectToBe(config.shape, 'TRIANGULAR');
                return new TriangularBoardShape(config.boardSize, topology);
        }
    }

    public override getRulesConfigDescription(): RulesConfigDescription<ConnectSixConfig> {
        return ConnectSixRules.RULES_CONFIG_DESCRIPTION;
    }

    public override applyLegalMove(
        move: ConnectSixMove,
        state: TopologicGameState<FourStatePiece, Direction>,
    ): TopologicGameState<FourStatePiece, Direction> {
        const player: FourStatePiece = FourStatePiece.ofPlayer(state.getCurrentPlayer());
        let resultingState: TopologicGameState<FourStatePiece, Direction> = state;
        for (const coord of move.coords) {
            resultingState = resultingState.withPieceAt(coord, player);
        }
        return resultingState.incrementTurn();
    }

    public override isLegal(
        move: ConnectSixMove,
        state: TopologicGameState<FourStatePiece, Direction>,
        config: ConnectSixConfig,
    ): MGPFallible<void> {
        if (state.turn === 0 && move.coords.size() !== 1) {
            return MGPFallible.failure(ConnectSixFailure.YOU_MUST_DROP_ONE_AT_FIRST_TURN());
        }
        const expectedDroppedPieces: number = this.getAwaitedDrops(state, config);
        if (move.coords.size() !== expectedDroppedPieces) {
            return MGPFallible.failure(ConnectSixFailure.YOU_MUST_PLAY_EXACTLY_N_PIECES(expectedDroppedPieces));
        }
        for (const coord of move.coords) {
            if (state.isNotOnBoard(coord)) {
                return MGPValidation.failure(CoordFailure.OUT_OF_RANGE(coord));
            }
            if (state.getPieceAt(coord).isPlayer()) {
                return MGPValidation.failure(RulesFailure.MUST_CLICK_ON_EMPTY_SQUARE());
            }
        }
        return MGPValidation.SUCCESS;
    }

    private countRemainingDrops(state: TopologicGameState<FourStatePiece, Direction>): number {
        return state.getCoordsAndContents()
            .filter((coordAndContent: { coord: Coord; content: FourStatePiece }) => {
                return coordAndContent.content.equals(FourStatePiece.EMPTY);
            }).length;
    }

    public override getInitialState(config: ConnectSixConfig): TopologicGameState<FourStatePiece, Direction> {
        const topology: Topology<Direction> = ConnectSixRules.getTopology(config);
        const shape: TopologicBoardShape<Direction> = ConnectSixRules.getBoardShape(config, topology);
        return TopologicGameStateWithTable.empty(
            FourStatePiece.UNREACHABLE,
            FourStatePiece.EMPTY,
            topology,
            shape,
        );
    }

    public override getGameStatus(
        node: GameNode<ConnectSixMove, TopologicGameState<FourStatePiece, Direction>>,
        config: ConnectSixConfig,
    ): GameStatus {
        const state: TopologicGameState<FourStatePiece, Direction> = node.gameState;
        const victoriousCoord: Coord[] = ConnectSixRules.getHelper(config).getVictoriousCoord(state);
        if (victoriousCoord.length > 0) {
            return GameStatus.getVictory(state.getCurrentOpponent());
        }
        if (this.isBoardFull(state)) {
            return GameStatus.DRAW;
        } else {
            return GameStatus.ONGOING;
        }
    }

    private isBoardFull(state: TopologicGameState<FourStatePiece, Direction>): boolean {
        return state
            .getAllCoords()
            .filter((coord: Coord) => {
                return state.getPieceAt(coord).isPlayer() === false;
            }).length === 0;
    }

    public getAwaitedDrops(state: TopologicGameState<FourStatePiece, Direction>, config: ConnectSixConfig): number {
        if (state.turn === 0) {
            return 1;
        }
        const remainingDrops: number = this.countRemainingDrops(state);
        return Math.min(remainingDrops, config.dropAfterFirstTurn);
    }

}
