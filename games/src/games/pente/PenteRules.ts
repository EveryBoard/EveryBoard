import { MGPOptional, MGPValidation, Utils } from '@everyboard/lib';

import { NumberConfig } from '../../config/NumberConfig';
import { RulesConfigDescription } from '../../config/RulesConfigDescription';
import { RulesConfigDescriptionLocalizable } from '../../config/RulesConfigDescriptionLocalizable';
import { GameNode } from '../../jscaip/AI/GameNode';
import { Coord, CoordFailure } from '../../jscaip/Coord';
import { EightDirectionNInARowHelper } from '../../jscaip/EightDirectionNInARowHelper';
import { GameStatus } from '../../jscaip/GameStatus';
import { Player, PlayerOrNone } from '../../jscaip/Player';
import { PlayerNumberMap } from '../../jscaip/PlayerNumberMap';
import { ConfigurableRules } from '../../jscaip/Rules';
import { RulesFailure } from '../../jscaip/RulesFailure';
import { TableUtils } from '../../jscaip/TableUtils';
import { EightDirection } from '../../jscaip/direction/EightDirection';
import { MGPValidators } from '../../utils/MGPValidator';

import { PenteConfig } from './PenteConfig';
import { PenteMove } from './PenteMove';
import { PenteState } from './PenteState';

type PenteHelper = EightDirectionNInARowHelper<PlayerOrNone>;

export class PenteNode extends GameNode<PenteMove, PenteState> {}

export class PenteRules extends ConfigurableRules<PenteMove, PenteState, PenteConfig> {

    public static readonly RULES_CONFIG_DESCRIPTION: RulesConfigDescription<PenteConfig> =
        new RulesConfigDescription<PenteConfig>({
            name: (): string => $localize`Default`,
            config: {
                width: new NumberConfig(19, RulesConfigDescriptionLocalizable.WIDTH, MGPValidators.range(1, 99)),
                height: new NumberConfig(19, RulesConfigDescriptionLocalizable.HEIGHT, MGPValidators.range(1, 99)),
                capturesNeededToWin: new NumberConfig(10, () => $localize`Captured stones needed to win`, MGPValidators.range(1, 123456)),
                nInARow: new NumberConfig(
                    5,
                    RulesConfigDescriptionLocalizable.ALIGNMENT_SIZE,
                    MGPValidators.range(3, 99),
                ),
                sizeOfSandwich: new NumberConfig(2, () => $localize`Size of captures`, MGPValidators.range(1, 99)),
            },
        });

    private static singleton: MGPOptional<PenteRules> = MGPOptional.empty();

    public static get(): PenteRules {
        if (PenteRules.singleton.isAbsent()) {
            PenteRules.singleton = MGPOptional.of(new PenteRules());
        }
        return PenteRules.singleton.get();
    }

    public override getInitialState(config: PenteConfig): PenteState {
        const board: PlayerOrNone[][] = TableUtils.create(
            config.width,
            config.height,
            PlayerOrNone.NONE,
        );
        const cx: number = Math.floor(config.width / 2);
        const cy: number = Math.floor(config.height / 2);
        board[cy][cx] = PlayerOrNone.ONE;
        return new PenteState(board, PlayerNumberMap.of(0, 0), 0);
    }

    public override getRulesConfigDescription(): RulesConfigDescription<PenteConfig> {
        return PenteRules.RULES_CONFIG_DESCRIPTION;
    }

    public override isLegal(move: PenteMove, state: PenteState): MGPValidation {
        if (state.isNotOnBoard(move.coord)) {
            return MGPValidation.failure(CoordFailure.OUT_OF_RANGE(move.coord));
        } else if (state.getPieceAt(move.coord).isPlayer()) {
            return MGPValidation.failure(RulesFailure.MUST_CLICK_ON_EMPTY_SQUARE());
        } else {
            return MGPValidation.SUCCESS;
        }
    }

    public override applyLegalMove(
        move: PenteMove,
        state: PenteState,
        config: PenteConfig,
        _info: void,
    ): PenteState {
        const player: Player = state.getCurrentPlayer();
        const newBoard: PlayerOrNone[][] = state.getCopiedBoard();
        newBoard[move.coord.y][move.coord.x] = player;
        const capturedPieces: Coord[] = this.getCaptures(move.coord, state, config, player);
        for (const captured of capturedPieces) {
            newBoard[captured.y][captured.x] = PlayerOrNone.NONE;
        }
        const captures: PlayerNumberMap = state.captures.getCopy();
        captures.add(player, capturedPieces.length);
        return state
            .withBoard(newBoard)
            .withCaptures(captures)
            .incrementTurn();
    }

    public getCaptures(coord: Coord, state: PenteState, config: PenteConfig, player: Player): Coord[] {
        const opponent: Player = player.getOpponent();
        const captures: Coord[] = [];
        const sizeOfCapture: number = config.sizeOfSandwich;
        for (const direction of EightDirection.factory.all) {
            let i: number = 1;
            let potentialCapture: Coord = coord.getNext(direction, i);
            const captured: Coord[] = [potentialCapture];
            while (state.hasPieceAt(potentialCapture, opponent) && i < sizeOfCapture)
            {
                i++;
                potentialCapture = potentialCapture.getNext(direction, 1);
                captured.push(potentialCapture);
            }
            const sandwicher: Coord = coord.getNext(direction, sizeOfCapture + 1);
            if (state.hasPieceAt(potentialCapture, opponent) &&
                i === sizeOfCapture &&
                state.hasPieceAt(sandwicher, player))
            {
                captures.push(...captured);
            }
        }
        return captures;
    }

    public override getGameStatus(node: PenteNode, config: PenteConfig): GameStatus {
        const state: PenteState = node.gameState;
        const opponent: Player = state.getCurrentOpponent();
        const capturesNeededToWin: number = config.capturesNeededToWin;
        if (capturesNeededToWin <= state.captures.get(opponent)) {
            return GameStatus.getVictory(opponent);
        }
        const victoriousCoords: Coord[] = this.getHelper(config).getVictoriousCoord(state);
        if (victoriousCoords.length > 0) {
            return GameStatus.getVictory(opponent);
        }
        if (this.stillHaveEmptySquare(state)) {
            return GameStatus.ONGOING;
        } else {
            return GameStatus.DRAW;
        }
    }

    public getHelper(config: PenteConfig): PenteHelper {
        return new EightDirectionNInARowHelper(Utils.identity, config.nInARow);
    }

    private stillHaveEmptySquare(state: PenteState): boolean {
        const width: number = state.getWidth();
        const height: number = state.getHeight();
        for (let y: number = 0; y < height; y++) {
            for (let x: number = 0; x < width; x++) {
                if (state.board[y][x].isNone()) {
                    return true;
                }
            }
        }
        return false;
    }

}
