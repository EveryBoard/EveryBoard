import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal, WritableSignal } from '@angular/core';

import { Coord, Table, TableUtils } from '@everyboard/games';
import { GameStatus } from '@everyboard/games';
import { PlayerOrNone } from '@everyboard/games';
import { PlayerNumberMap } from '@everyboard/games';
import { RulesFailure } from '@everyboard/games';
import { Vector } from '@everyboard/games';
import { ScoreName } from '@everyboard/games';
import { ConspirateursHeuristic } from '@everyboard/games/conspirateurs';
import {
    ConspirateursMove,
    ConspirateursMoveDrop,
    ConspirateursMoveJump,
    ConspirateursMoveSimple,
} from '@everyboard/games/conspirateurs';
import { ConspirateursMoveGenerator } from '@everyboard/games/conspirateurs';
import { ConspirateursRules } from '@everyboard/games/conspirateurs';
import { ConspirateursState } from '@everyboard/games/conspirateurs';
import { MGPFallible, MGPOptional, MGPValidation, Set } from '@everyboard/lib';

import { ViewBox } from '../../components/game-components/GameComponentUtils';
import { ClickHandler } from '../../components/game-components/game-component/ClickHandler';
import { GameComponent } from '../../components/game-components/game-component/GameComponent';

interface SquareInfo {
    readonly coord: Coord;
    readonly squareClasses: string[];
    readonly shelterClasses: string[];
    readonly hasPieceToDraw: boolean;
    readonly isShelter: boolean;
    readonly isOccupiedShelter: boolean;
}

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    selector: 'app-conspirateurs',
    templateUrl: './conspirateurs.component.html',
    styleUrls: ['../../components/game-components/game-component/game-component.scss'],
    imports: [NgClass],
})
export class ConspirateursComponent extends GameComponent<ConspirateursRules, ConspirateursMove, ConspirateursState> {

    protected readonly PIECE_RADIUS: number = (this.SPACE_SIZE / 2) - this.STROKE_WIDTH;
    protected readonly ALL_SHELTERS: ReadonlyArray<Coord> = ConspirateursState.ALL_SHELTERS;
    protected readonly CENTRAL_ZONE_START: Coord = ConspirateursState.CENTRAL_ZONE_TOP_LEFT;
    protected readonly CENTRAL_ZONE_SIZE: Vector = new Vector(
        ConspirateursState.CENTRAL_ZONE_BOTTOM_RIGHT.x - ConspirateursState.CENTRAL_ZONE_TOP_LEFT.x + 1,
        ConspirateursState.CENTRAL_ZONE_BOTTOM_RIGHT.y - ConspirateursState.CENTRAL_ZONE_TOP_LEFT.y + 1,
    );
    protected readonly dropPhase: WritableSignal<boolean> = signal(true);
    protected readonly boardInfo: WritableSignal<Table<SquareInfo>> = signal([]);
    protected readonly victory: WritableSignal<Set<Coord>> = signal(new Set());
    protected readonly viewInfoLastMoveArrow: WritableSignal<string> = signal('');
    protected readonly sidePieces: WritableSignal<PlayerNumberMap> = signal(PlayerNumberMap.of(20, 20));
    private readonly selected: WritableSignal<MGPOptional<Coord>> = signal(MGPOptional.empty());

    private readonly jumpInConstruction: WritableSignal<MGPOptional<ConspirateursMoveJump>> =
        signal(MGPOptional.empty());

    protected readonly lastMoveArrow: WritableSignal<MGPOptional<string>> = signal(MGPOptional.empty());

    private readonly lastDrop: WritableSignal<MGPOptional<Coord>> = signal(MGPOptional.empty());
    private readonly lastJump: WritableSignal<MGPOptional<ConspirateursMoveJump>> = signal(MGPOptional.empty());
    private readonly lastStep: WritableSignal<MGPOptional<ConspirateursMoveSimple>> = signal(MGPOptional.empty());
    private readonly victoriousCoords: WritableSignal<Set<Coord>> = signal(new Set());

    public constructor() {
        super('Conspirateurs');
        this.aiConfig = {
            minimax: [{
                id: 'Jump',
                name: $localize`Jump`,
                heuristic: (): ConspirateursHeuristic => new ConspirateursHeuristic(),
                moveGenerator: (): ConspirateursMoveGenerator => new ConspirateursMoveGenerator(),
            }],
            mcts: [{
                id: 'default',
                name: $localize`MCTS`,
                moveGenerator: (): ConspirateursMoveGenerator => new ConspirateursMoveGenerator(),
            }],
        };
        this.encoder = ConspirateursMove.encoder;
    }

    protected override computeViewBox(): ViewBox {
        return new ViewBox(-100, 0, 1915, 1715);
    }

    public override async updateBoard(_triggerAnimation: boolean): Promise<void> {
        this.updateViewInfo();
        this.updateScores();
    }

    private updateScores(): void {
        this.scores.set(MGPOptional.of(this.rules.getProtectedPieces(this.state())));
    }

    protected override getScoreName(): ScoreName {
        return ScoreName.PROTECTED_PIECES;
    }

    private updateViewInfo(): void {
        const state: ConspirateursState = this.state();
        this.dropPhase.set(state.isDropPhase());
        const boardInfo: SquareInfo[][] = [];
        for (let y: number = 0; y < state.getHeight(); y++) {
            boardInfo.push([]);
            for (let x: number = 0; x < state.getWidth(); x++) {
                const coord: Coord = new Coord(x, y);
                const content: PlayerOrNone = state.getPieceAt(coord);
                const squareInfo: SquareInfo = {
                    coord,
                    squareClasses: [],
                    shelterClasses: ['no-fill'],
                    hasPieceToDraw: content.isPlayer(),
                    isShelter: false,
                    isOccupiedShelter: false,
                };
                boardInfo[y].push(squareInfo);
            }
        }
        this.boardInfo.set(boardInfo);
        this.sidePieces.set(state.getSidePieces());
        this.updateSelected();
        this.updateShelterHighlights();
    }

    private updateSelected(): void {
        if (this.selected().isPresent()) {
            if (this.jumpInConstruction().isPresent()) {
                const jump: ConspirateursMoveJump = this.jumpInConstruction().get();
                const jumpStart: Coord = jump.getStartingCoord();
                const jumpCurrent: Coord = jump.getEndingCoord();
                const boardInfo: Table<SquareInfo> = TableUtils.map(
                    this.boardInfo(),
                    (squareInfo: SquareInfo, x: number, y: number) => {
                        const coord: Coord = new Coord(x, y);
                        if (jumpStart.equals(coord)) {
                            return {
                                ...squareInfo,
                                hasPieceToDraw: false,
                            };
                        } else if (jumpCurrent.equals(coord)) {
                            return {
                                ...squareInfo,
                                hasPieceToDraw: true,
                            };
                        } else {
                            return squareInfo;
                        }
                    },
                );
                for (const coord of jump.coords) {
                    boardInfo[coord.y][coord.x].squareClasses.push('moved-fill');
                }
                this.boardInfo.set(boardInfo);
            }
        }
    }

    private updateShelterHighlights(): void {
        const state: ConspirateursState = this.state();
        const gameStatus: GameStatus = ConspirateursRules.get().getGameStatus(this.node());
        const gameFinished: boolean = gameStatus.isEndGame;
        const victoriousCoords: Coord[] = [];
        for (const shelter of ConspirateursState.ALL_SHELTERS) {
            const squareInfo: SquareInfo = this.boardInfo()[shelter.y][shelter.x];
            const owner: PlayerOrNone = state.getPieceAt(shelter);
            const spaceIsOccupiedButNobodyWon: boolean = gameFinished === false && owner.isPlayer();
            const shelterBelongToWinner: boolean = gameFinished && owner === gameStatus.winner;
            if (shelterBelongToWinner || spaceIsOccupiedButNobodyWon)
            {
                squareInfo.shelterClasses.push('selectable-stroke');
                victoriousCoords.push(shelter);
                squareInfo.squareClasses.push('victory-fill');
            }
        }
        this.victoriousCoords.set(new Set(victoriousCoords));
    }

    public hasPieceToDraw(x: number, y: number): boolean {
        const coord: Coord = new Coord(x, y);
        if (this.isStartingCoordOfMovingPiece(coord)) {
            return false;
        }
        return this.state().getPieceAt(coord).isPlayer() ||
               this.isLandingCoordOfMovingPiece(coord);
    }

    private isStartingCoordOfMovingPiece(coord: Coord): boolean {
        return this.jumpInConstruction().isPresent() &&
               this.jumpInConstruction().get().getStartingCoord().equals(coord);
    }

    private isLandingCoordOfMovingPiece(coord: Coord): boolean {
        return this.jumpInConstruction().isPresent() &&
               this.jumpInConstruction().get().getEndingCoord().equals(coord);
    }

    public getPieceClasses(x: number, y: number): string[] {
        const coord: Coord = new Coord(x, y);
        const piece: PlayerOrNone = this.state().getPieceAt(coord);
        const classes: string[] = [
            this.getPlayerClass(piece),
        ];
        if (this.selected().equalsValue(coord)) {
            classes.push('selected-stroke');
        }
        if (this.jumpInConstruction().isPresent() &&
            this.jumpInConstruction().get().coords.some((c: Coord) => c.equals(coord)))
        {
            const currentPlayerFill: string = this.getPlayerClass(this.getCurrentPlayer());
            classes.push('selected-stroke', currentPlayerFill);
        }
        if (this.victoriousCoords().contains(coord)) {
            classes.push('victory-stroke');
        }
        return classes;
    }

    public getSpaceClasses(x: number, y: number): string[] {
        const coord: Coord = new Coord(x, y);
        if (this.isPartOfJumpInProgress(coord) ||
            this.isPartOfLastMove(coord))
        {
            return ['moved-fill'];
        } else if (this.victoriousCoords().contains(coord)) {
            return ['victory-fill'];
        } else {
            return [];
        }
    }

    private isPartOfLastMove(coord: Coord): boolean {
        return this.lastDrop().equalsValue(coord) ||
               this.isPartOfLastJump(coord) ||
               this.isPartOfLastStep(coord);
    }

    private isPartOfLastStep(coord: Coord): boolean {
        return this.lastStep().isPresent() &&
               this.lastStep().get().getCoords().some((c: Coord) => c.equals(coord));
    }

    private isPartOfLastJump(coord: Coord): boolean {
        return this.lastJump().isPresent() &&
               this.lastJump().get().coords.some((c: Coord) => c.equals(coord));
    }

    private isPartOfJumpInProgress(coord: Coord): boolean {
        return this.jumpInConstruction().isPresent() &&
               this.jumpInConstruction().get().coords.some((c: Coord) => c.equals(coord));
    }

    protected override async showLastMove(move: ConspirateursMove): Promise<void> {
        if (ConspirateursMove.isDrop(move)) {
            this.lastDrop.set(MGPOptional.of(move.coord));
        } else if (ConspirateursMove.isSimple(move)) {
            this.lastStep.set(MGPOptional.of(move));
        } else {
            let lastMoveArrow: string = '';
            for (const coord of move.coords) {
                const boardInfo: Table<SquareInfo> = this.boardInfo();
                boardInfo[coord.y][coord.x].squareClasses.push('moved-fill');
                this.boardInfo.set(boardInfo);
                lastMoveArrow += (coord.x * this.SPACE_SIZE) + this.SPACE_SIZE/2 + this.STROKE_WIDTH;
                lastMoveArrow += ' ';
                lastMoveArrow += (coord.y * this.SPACE_SIZE) + this.SPACE_SIZE/2 + this.STROKE_WIDTH;
                lastMoveArrow += ' ';
            }
            this.lastMoveArrow.set(MGPOptional.of(lastMoveArrow));
            this.lastJump.set(MGPOptional.of(move));
        }
    }

    public override hideLastMove(): void {
        this.lastMoveArrow.set(MGPOptional.empty());
        this.lastDrop.set(MGPOptional.empty());
        this.lastJump.set(MGPOptional.empty());
        this.lastStep.set(MGPOptional.empty());
    }

    public override async cancelMoveAttempt(): Promise<void> {

        this.jumpInConstruction.set(MGPOptional.empty());
        this.selected.set(MGPOptional.empty());
    }

    @ClickHandler((coord: Coord) => `#click-${ coord.x }-${ coord.y }`)
    public async onClick(coord: Coord): Promise<MGPValidation> {
        const state: ConspirateursState = this.state();
        const piece: PlayerOrNone = state.getPieceAt(coord);
        if (state.getPieceAt(coord) === this.getCurrentPlayer()) {
            if (this.selected().equalsValue(coord)) {
                return this.cancelMove();
            } else {
                this.selected.set(MGPOptional.of(coord));
                this.jumpInConstruction.set(MGPOptional.empty());
            }
            this.updateViewInfo();
            return MGPValidation.SUCCESS;
        } else if (this.jumpInConstruction().isPresent()) {
            return this.constructJump(coord);
        } else if (this.selected().isPresent()) {
            return this.selectNextCoord(coord);
        } else if (state.isDropPhase()) {
            const move: ConspirateursMove = ConspirateursMoveDrop.of(coord);
            return this.chooseMove(move);
        } else if (piece.isNone()) {
            return this.cancelMove(RulesFailure.MUST_CHOOSE_OWN_PIECE_NOT_EMPTY());
        } else {
            return this.cancelMove(RulesFailure.MUST_CHOOSE_OWN_PIECE_NOT_OPPONENT());
        }

    }

    private async constructJump(nextTarget: Coord): Promise<MGPValidation> {
        const jump: ConspirateursMoveJump = this.jumpInConstruction().get();
        const state: ConspirateursState = this.state();
        if (nextTarget.equals(jump.getEndingCoord())) {
            // double clicking on an early destination performs the jump
            return this.chooseMove(jump);
        } else {
            const newJump: MGPFallible<ConspirateursMoveJump> = jump.addJump(nextTarget);
            if (newJump.isFailure()) {
                return this.cancelMove(newJump.getReason());
            }
            const jumpLegality: MGPValidation = this.rules.jumpLegality(newJump.get(), state);
            if (jumpLegality.isFailure()) {
                return this.cancelMove(jumpLegality.getReason());
            }
            return this.updateJump(newJump.get());
        }
    }

    private async updateJump(jump: ConspirateursMoveJump): Promise<MGPValidation> {
        const state: ConspirateursState = this.state();
        if (this.rules.jumpHasPossibleNextTargets(jump, state)) {
            this.jumpInConstruction.set(MGPOptional.of(jump));
            this.updateViewInfo();
            return MGPValidation.SUCCESS;
        } else {
            return this.chooseMove(jump);
        }
    }

    private async selectNextCoord(coord: Coord): Promise<MGPValidation> {
        const selected: Coord = this.selected().get();
        const move: MGPFallible<ConspirateursMove> = ConspirateursMoveSimple.from(selected, coord);
        if (move.isSuccess()) {
            return this.chooseMove(move.get());
        } else {
            const jump: MGPFallible<ConspirateursMoveJump> = ConspirateursMoveJump.from([selected, coord]);
            if (jump.isFailure()) {
                return this.cancelMove(jump.getReason());
            }
            return this.updateJump(jump.get());
        }
    }

}
