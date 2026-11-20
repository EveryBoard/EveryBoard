/* eslint-disable max-lines-per-function */
import { MGPFallible, MGPOptional, MGPValidation, ReversibleMap, Utils, Set } from '@everyboard/lib';

import { GameNode } from '../../../jscaip/AI/GameNode';
import { Coord } from '../../../jscaip/Coord';
import { GameStatus } from '../../../jscaip/GameStatus';
import { Orthogonal } from '../../../jscaip/Orthogonal';
import { Player } from '../../../jscaip/Player';
import { PlayerNumberMap } from '../../../jscaip/PlayerMap';
import { ConfigurableRules } from '../../../jscaip/Rules';
import { Table, TableUtils } from '../../../jscaip/TableUtils';
import { Localized } from '../../../utils/LocaleUtils';

import { MancalaConfig } from './MancalaConfig';
import { MancalaFailure } from './MancalaFailure';
import { MancalaDistribution, MancalaDistributionDirection, MancalaMove } from './MancalaMove';
import { MancalaState } from './MancalaState';

export interface MancalaCaptureResult {

    captureMap: Table<number>;

    capturedSum: number;

    resultingState: MancalaState;
}

export type MancalaDistributionResult = {

    captureMap: Table<number>;

    capturedSum: number;

    filledCoords: Coord[];

    passedByStoreNTimes: number;

    resultingState: MancalaState;

    endsUpInStore: boolean;
}

export type MancalaDropResult = {

    captureMap: Table<number>;

    capturedSum: number;

    resultingState: MancalaState;
}

export class MancalaNode extends GameNode<MancalaMove, MancalaState> {}

export abstract class MancalaRules<C extends MancalaConfig = MancalaConfig>
    extends ConfigurableRules<MancalaMove, MancalaState, C> {

    public static readonly FEED_ORIGINAL_HOUSE: Localized = () => $localize`Feed original house`;
    public static readonly MUST_FEED: Localized = () => $localize`You must feed`;
    public static readonly PASS_BY_PLAYER_STORE: Localized = () => $localize`Pass by player store`;
    public static readonly MULTIPLE_SOW: Localized = () => $localize`Continue distribution after last seed ends in store`;
    public static readonly CYCLICAL_LAP: Localized = () => $localize`Continue distribution until capture or empty house`;
    public static readonly SEEDS_BY_HOUSE: Localized = () => $localize`Seeds by house`;
    public static readonly NUMBER_OF_ROWS: Localized = () => $localize`Number of rows`;
    public static readonly VERTICAL_SOWING: Localized = () => $localize`Allow vertical sowing`;

    // These are the coordinates of the store. These are fake coordinates since the stores are not on the board
    public static FAKE_STORE_COORD: ReversibleMap<Player, Coord> = new ReversibleMap([
        { key: Player.ZERO, value: new Coord(-1, -1) },
        { key: Player.ONE, value: new Coord(-1, +1) },
    ]);

    public static isStarving(player: Player, board: Table<number>, config: MancalaConfig): boolean {
        return MancalaRules.getAllCoordOf(player, config).every((coord: Coord) => {
            return board[coord.y][coord.x] <= 0;
        });
    }

    public static getAllCoordOf(player: Player, config: MancalaConfig): Coord[] {
        const coords: Coord[] = [];
        const y0: number = player === Player.ZERO ? config.numberOfRows : 0;
        for (let y: number = 0; y < config.numberOfRows; y++) {
            for (let x: number = 0; x < config.width; x++) {
                coords.push(new Coord(x, y + y0));
            }
        }
        return coords;
    }

    public static getEmptyDistributionResult(state: MancalaState): MancalaDistributionResult {
        return {
            capturedSum: 0,
            captureMap: TableUtils.create(
                state.getWidth(),
                state.getHeight(),
                0,
            ),
            endsUpInStore: false,
            filledCoords: [],
            passedByStoreNTimes: 0,
            resultingState: state,
        };
    }

    public static getInitialState(config: MancalaConfig): MancalaState {
        const board: number[][] = TableUtils.create(config.width, config.numberOfRows * 2, config.seedsByHouse);
        return new MancalaState(board, 0, PlayerNumberMap.of(0, 0));
    }

    protected constructor(protected readonly capturableValues: number[]) {
        super();
    }

    public override isLegal(move: MancalaMove, state: MancalaState, config: MancalaConfig): MGPValidation {
        console.log('isLegal 0')
        let canStillPlay: boolean = true;
        for (const distribution of move) {
            console.log('isLegal 1')
            Utils.assert(canStillPlay, 'Cannot play after non kalah move');
            const distributionResult: MGPFallible<boolean> = this.isLegalDistribution(distribution, state, config);
            if (distributionResult.isFailure()) {
        console.log('isLegal 2')
                return MGPValidation.ofFallible(distributionResult);
            } else {

        console.log('isLegal 3')
                const previousDistributionResult: MancalaDistributionResult =
                    MancalaRules.getEmptyDistributionResult(state);
                state =
                    this.distributeHouse(distribution, previousDistributionResult, config).resultingState;
                canStillPlay = distributionResult.get();
            }
        }
        if (config.mustContinueDistributionAfterStore) {
            Utils.assert(canStillPlay === false, 'Must continue playing after kalah move');
        }
        if (config.mustFeed) {
        console.log('isLegal 4')
            const opponent: Player = state.getCurrentOpponent();
            const opponentIsStarving: boolean = MancalaRules.isStarving(opponent, state.board, config);
            const playerDoesEmbargo: boolean = this.canDistribute(state.getCurrentPlayer(), state, config);
            if (opponentIsStarving && playerDoesEmbargo) {

        console.log('isLegal 5')
                return MGPValidation.failure(MancalaFailure.SHOULD_DISTRIBUTE());
            }
        }
        console.log('isLegal 6')
        return MGPValidation.SUCCESS;
    }

    public override getInitialState(config: MancalaConfig): MancalaState {
        return MancalaRules.getInitialState(config);
    }

    /**
     * If the distribution is illegal, returns a failure including the failure reason
     * If the distribution is legal, return a MGPFallible of a boolean that is true if user can still play
     */
    private isLegalDistribution(
        distribution: MancalaDistribution,
        state: MancalaState,
        config: MancalaConfig,
    ): MGPFallible<boolean> {
        if (this.isVerticalDistribution(distribution.direction) && config.verticalSowing === false) {
            return MGPFallible.failure(MancalaFailure.VERTICAL_SOWING_NOT_ALLOWED());
        }
        if (state.getPieceAt(distribution.coord) === 0) {
            return MGPFallible.failure(MancalaFailure.MUST_CHOOSE_NON_EMPTY_HOUSE());
        }
        const spaceOwner: Player = this.getSpaceOwner(distribution.coord, config);
        if (spaceOwner === state.getCurrentOpponent()) {
            return MGPFallible.failure(MancalaFailure.MUST_DISTRIBUTE_YOUR_OWN_HOUSES());
        }
        const distributionResult: MancalaDistributionResult =
            this.distributeMove(MancalaMove.of(distribution), state, config);
        const isStarving: boolean = MancalaRules.isStarving(
            distributionResult.resultingState.getCurrentPlayer(),
            distributionResult.resultingState.board,
            config,
        );
        return MGPFallible.success(distributionResult.endsUpInStore && isStarving === false);
    }

    private isVerticalDistribution(direction: MancalaDistributionDirection): boolean {
        return direction === 'UP';
    }

    /**
     * Apply the distribution part of the move.
     * Apply the capture that happened due to distribution (for example the passage in the store).
     * Should not increment the turn of the state.
     */
    public distributeMove(move: MancalaMove, state: MancalaState, config: MancalaConfig): MancalaDistributionResult {
        const player: Player = state.getCurrentPlayer();
        const filledCoords: Coord[] = [];
        let distributionResult: MancalaDistributionResult = {
            capturedSum: 0,
            captureMap: TableUtils.create(
                config.width,
                config.numberOfRows * 2,
                0,
            ),
            endsUpInStore: false,
            passedByStoreNTimes: 0,
            filledCoords: [],
            resultingState: state,
        };
        for (const distribution of move) {
            let houseToDistribute: Coord = distribution.coord;
            let mustDoOneMoreLap: boolean = true;
            while (mustDoOneMoreLap) {
                const lapDistribution: MancalaDistribution = MancalaDistribution.of(
                    distribution.direction,
                    houseToDistribute.x,
                    houseToDistribute.y,
                );
                distributionResult = this.distributeHouse(lapDistribution, distributionResult, config);
                const captures: PlayerNumberMap = distributionResult.resultingState.getScoresCopy();
                captures.add(player, distributionResult.passedByStoreNTimes);
                filledCoords.push(...distributionResult.filledCoords);
                houseToDistribute = distributionResult.filledCoords[distributionResult.filledCoords.length - 1];
                if (config.continueLapUntilCaptureOrEmptyHouse &&
                    distributionResult.endsUpInStore === false
                ) {
                    mustDoOneMoreLap = this.isHouseCapturableOrEmpty(
                        houseToDistribute,
                        distributionResult.resultingState,
                    ) === false;
                } else {
                    mustDoOneMoreLap = false;
                }
            }
        }
        return {
            endsUpInStore: distributionResult.endsUpInStore,
            filledCoords,
            passedByStoreNTimes: distributionResult.passedByStoreNTimes,
            resultingState: distributionResult.resultingState,
            capturedSum: 0,
            captureMap: distributionResult.captureMap,
        };
    }

    public isHouseCapturableOrEmpty(coord: Coord, state: MancalaState): boolean {
        const houseContent: number = state.getPieceAt(coord);
        return houseContent === 1 || this.capturableValues.some((value: number) => value === houseContent);
    }

    /**
     * Should capture if there is context for it, and not capture otherwise
     * Should NOT increment the turn of the state
     */
    public abstract applyCapture(
        distributionResult: MancalaDistributionResult,
        config: MancalaConfig,
    ): MancalaCaptureResult;

    public mustMonsoon(postCaptureState: MancalaState, config: MancalaConfig): Player[] {
        const postCaptureBoard: Table<number> = postCaptureState.getCopiedBoard();
        const opponent: Player = postCaptureState.getCurrentOpponent();
        const player: Player = postCaptureState.getCurrentPlayer();
        if (config.mustFeed) {
            if (MancalaRules.isStarving(player, postCaptureBoard, config) &&
                this.canDistribute(opponent, postCaptureState, config) === false
            ) {
                // We are starving, and opponent can't feed us.
                // Opponent takes all their last piece for themselves
                return [opponent];
            }
        } else {
            if (MancalaRules.isStarving(opponent, postCaptureBoard, config)) {
                return [player];
            } else if (MancalaRules.isStarving(player, postCaptureBoard, config)) {
                return [opponent];
            }
        }
        return [];
    }

    public override getGameStatus(node: MancalaNode, config: C): GameStatus {
        const state: MancalaState = node.gameState;
        const width: number = node.gameState.getWidth();
        const seedsByHouse: number = config.seedsByHouse;
        const halfOfTotalSeeds: number = width * seedsByHouse * config.numberOfRows;
        if (state.scores.get(Player.ZERO) > halfOfTotalSeeds) {
            return GameStatus.ZERO_WON;
        }
        if (state.scores.get(Player.ONE) > halfOfTotalSeeds) {
            return GameStatus.ONE_WON;
        }
        if (state.scores.get(Player.ZERO) === halfOfTotalSeeds &&
            state.scores.get(Player.ONE) === halfOfTotalSeeds)
        {
            return GameStatus.DRAW;
        }
        return GameStatus.ONGOING;
    }

    public override applyLegalMove(
        move: MancalaMove,
        state: MancalaState,
        config: MancalaConfig,
        _: void,
    ): MancalaState {
        const distributionsResult: MancalaDistributionResult = this.distributeMove(move, state, config);
        const captureResult: MancalaCaptureResult = this.applyCapture(distributionsResult, config);
        let resultingState: MancalaState = captureResult.resultingState;
        const playerToMonsoon: Player[] = this.mustMonsoon(resultingState, config);
        if (playerToMonsoon.length === 1) {
            // if the player distributed their last seeds and the opponent could not give them seeds
            const monsoonResult: MancalaCaptureResult = this.monsoon(playerToMonsoon[0], captureResult);
            resultingState = monsoonResult.resultingState;
        } else if (playerToMonsoon.length === 2) {
            // if the player distributed their last seeds and the opponent could not give them seeds
            const monsoonResult: MancalaCaptureResult = this.sharedMonsoon(captureResult);
            resultingState = monsoonResult.resultingState;
        }
        return new MancalaState(
            resultingState.board,
            resultingState.turn + 1,
            resultingState.scores,
        );
    }

    /**
     * Simply distribute the group of seeds in (x, y)
     * Does not make the capture nor verify the legality of the move
     * Returns the coords of the filled houses
     */
    public distributeHouse(
        distribution: MancalaDistribution,
        previousLapResult: MancalaDistributionResult,
        config: MancalaConfig,
    ): MancalaDistributionResult {
        const initial: Coord = distribution.coord;
        let coord: Coord = distribution.coord;
        let seedsInHand: number = previousLapResult.resultingState.getPieceAt(initial);
        let resultingState: MancalaState = previousLapResult.resultingState.setPieceAt(initial, 0);
        const player: Player = resultingState.getCurrentPlayer();
        // to remember in order not to sow in the starting space if we make a full turn
        const filledCoords: Coord[] = [];
        let passedByStoreNTimes: number = 0;
        let previousDropWasStore: boolean = false;
        let endsUpInStore: boolean = false;
        let capturedSum: number = 0;
        while (seedsInHand > 0) {
            previousDropWasStore = endsUpInStore;
            endsUpInStore = false;
            const nextCoord: MGPOptional<Coord> = this.getNextCoord(
                distribution.direction,
                coord,
                previousDropWasStore,
                previousLapResult.resultingState,
                config,
            );
            endsUpInStore = nextCoord.isAbsent();

            if (endsUpInStore) {
                passedByStoreNTimes++;
                resultingState = resultingState.feedStore(player);
                seedsInHand--;
                filledCoords.push(MancalaRules.FAKE_STORE_COORD.get(player).get());
            } else {
                coord = nextCoord.get();
                if (initial.equals(coord) === false || config.feedOriginalHouse) {
                    // not to distribute on our starting space
                    const dropResult: MancalaDropResult = this.getDropResult(seedsInHand, resultingState, coord);
                    resultingState = dropResult.resultingState;
                    previousLapResult.captureMap = TableUtils.add(previousLapResult.captureMap, dropResult.captureMap);
                    capturedSum += dropResult.capturedSum;
                    filledCoords.push(coord);
                    seedsInHand--; // drop in this space a piece we have in hand
                }
            }
        }
        return {
            filledCoords,
            passedByStoreNTimes,
            endsUpInStore,
            resultingState,
            capturedSum,
            captureMap: previousLapResult.captureMap,
        };
    }

    /**
     * @param config the config of the game
     * @param _seedsInHand the number of seed in hand at the drop moment
     * @param state the board on which a seed is going to be dropped
     * @param coord the coord to feed
     * @returns the result of the drop (updated)
     */
    public getDropResult(_seedsInHand: number, state: MancalaState, coord: Coord): MancalaDropResult {
        return {
            capturedSum: 0,
            captureMap: TableUtils.create(
                state.getWidth(),
                state.getHeight(),
                0,
            ),
            resultingState: state.feed(coord),
        };
    }

    public getNextCoord(
        direction: MancalaDistributionDirection,
        coord: Coord,
        previousDropWasStore: boolean,
        state: MancalaState,
        config: MancalaConfig,
    ): MGPOptional<Coord> {
        if (this.isVerticalDistribution(direction)) {
            return this.getNextVerticalCoord(coord, state);
        } else {
            return this.getNextHorizontalCoord(coord, previousDropWasStore, state, config);
        }
    }

    private getNextVerticalCoord(coord: Coord, state: MancalaState): MGPOptional<Coord> {
        let y: number = coord.y - 1;
        if (y < 0) {
            y = state.getHeight() - 1;
        }
        return MGPOptional.of(new Coord(coord.x, y));
    }

    private getNextHorizontalCoord(
        coord: Coord,
        previousDropWasStore: boolean,
        state: MancalaState,
        config: MancalaConfig,
    ): MGPOptional<Coord> {
        const coordOwner: Player = this.getSpaceOwner(coord, config);
        const horizontalDirection: Orthogonal = coordOwner === Player.ONE ? Orthogonal.RIGHT : Orthogonal.LEFT;
        const nextCoord: Coord = coord.getNext(horizontalDirection);
        if (state.isOnBoard(nextCoord)) {
            return MGPOptional.of(nextCoord); // normal next
        }
        const isPlayerStore: boolean = state.getCurrentPlayer() === Player.ZERO ?
            nextCoord.x === -1 :
            nextCoord.x === config.width
        ;
        if (config.passByPlayerStore && isPlayerStore && previousDropWasStore === false) {
            return MGPOptional.empty(); // This seed is dropped in the store
        }
        const newY: number = this.getOppositeY(coord, config);
        const newCoord: Coord = new Coord(coord.x, newY);
        return MGPOptional.of(newCoord); // switched sid
    }

    public getOppositeY(coord: Coord, config: MancalaConfig): number {
        const coordOwner: Player = this.getSpaceOwner(coord, config);
        const verticalDirection: Orthogonal = coordOwner === Player.ONE ? Orthogonal.DOWN : Orthogonal.UP;
        const verticalFactor: number = 2 * Math.abs((config.numberOfRows - 0.5) - coord.y);
        return coord.y + (verticalFactor * verticalDirection.y);
    }

    public getStoreOwner(coord: Coord): MGPOptional<Set<Player>> {
        return MancalaRules.FAKE_STORE_COORD.reverse().get(coord);
    }

    public getSpaceOwner(coord: Coord, config: MancalaConfig): Player {
        const owner: MGPOptional<Set<Player>> = this.getStoreOwner(coord);
        if (owner.isPresent()) {
            return owner.get().getAnyElement().get(); // Only one player can be in there
        } else {
            return coord.y < config.numberOfRows ? Player.ONE : Player.ZERO;
        }
    }

    public doesDistribute(x: number, y: number, state: MancalaState, config: MancalaConfig): boolean {
        const board: Table<number> = state.board;
        let pieceNeededToFeedStore: number;
        if (y === 0) {
            pieceNeededToFeedStore = state.getWidth() - x;
        } else {
            pieceNeededToFeedStore = x + 1;
        }
        const storeOffset: number = config.passByPlayerStore ? 1 : 0;
        const pieceNeededToFeedOpponent: number = pieceNeededToFeedStore + storeOffset;
        return pieceNeededToFeedOpponent <= board[y][x]; // distribution from right to left
    }

    public canDistribute(player: Player, state: MancalaState, config: MancalaConfig): boolean {
        for (const coord of MancalaRules.getAllCoordOf(player, config)) {
            if (this.doesDistribute(coord.x, coord.y, state, config)) {
                return true;
            }
        }
        return false;
    }

    /**
      * Captures all the seeds of the monsooning player.
      * Returns the sum of all captured seeds.
      * Is called when a game is over because of starvation
      * Or for Ba-awa/Adi: when we drop below 9 pieces
      */
    public monsoon(monsooningPlayer: Player, postCaptureResult: MancalaCaptureResult): MancalaCaptureResult {
        const state: MancalaState = postCaptureResult.resultingState;
        const resultingBoard: number[][] = TableUtils.create(state.getWidth(), state.getHeight(), 0);
        const captured: PlayerNumberMap = state.getScoresCopy();
        const capturedSum: number = state.getTotalRemainingSeeds();
        const captureMap: number[][] = TableUtils.add(postCaptureResult.captureMap, state.board);
        captured.add(monsooningPlayer, capturedSum);
        return {
            capturedSum,
            captureMap,
            resultingState: new MancalaState(resultingBoard, state.turn, captured),
        };
    }

    public sharedMonsoon(postCaptureResult: MancalaCaptureResult): MancalaCaptureResult {
        const state: MancalaState = postCaptureResult.resultingState;
        const resultingBoard: number[][] = TableUtils.create(state.getWidth(), state.getHeight(), 0);
        const captured: PlayerNumberMap = state.getScoresCopy();
        const capturedSum: number = state.getTotalRemainingSeeds();
        const captureMap: number[][] = TableUtils.add(postCaptureResult.captureMap, state.board);
        captured.add(Player.ZERO, Math.floor(capturedSum / 2));
        captured.add(Player.ONE, Math.floor(capturedSum / 2));
        return {
            capturedSum,
            captureMap,
            resultingState: new MancalaState(resultingBoard, state.turn, captured),
        };
    }

    public isCapturableValue(value: number): boolean {
        return this.capturableValues.some(
            (capturableValue: number) => capturableValue === value,
        );
    }

}
