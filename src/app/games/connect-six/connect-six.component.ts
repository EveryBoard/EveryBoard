import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, computed, Component, signal, WritableSignal, Signal } from '@angular/core';

import { Coord, Table, TableUtils } from '@everyboard/games';
import { FourStatePiece } from '@everyboard/games';
import { PlayerOrNone } from '@everyboard/games';
import { RulesFailure } from '@everyboard/games';
import { TopologicGameState } from '@everyboard/games';
import { Direction } from '@everyboard/games';
import { ConnectSixAlignmentHeuristic } from '@everyboard/games/connect-six';
import { ConnectSixMove } from '@everyboard/games/connect-six';
import { ConnectSixMoveGenerator } from '@everyboard/games/connect-six';
import { ConnectSixConfig } from '@everyboard/games/connect-six';
import { MGPValidation, Set } from '@everyboard/lib';
import { ConnectSixRules } from '@everyboard/games/connect-six';
import { ConnectSixState } from '@everyboard/games/connect-six';

import { ClickHandler } from '../../components/game-components/game-component/ClickHandler';
import { TopologicGameComponent } from '../../components/game-components/topologic-game-component/TopologicGameComponent';

@Component({
    selector: 'app-connect-six',
    templateUrl: './connect-six.component.html',
    styleUrls: ['../../components/game-components/game-component/game-component.scss'],
    imports: [NgClass],
})
export class ConnectSixComponent extends TopologicGameComponent<
    ConnectSixRules,
    ConnectSixMove,
    TopologicGameState<FourStatePiece, Direction>,
    FourStatePiece,
    ConnectSixConfig
> {
    protected coordsAndContents: WritableSignal<{ coord: Coord; content: FourStatePiece }[]> = signal([]);

    protected readonly droppedCoords: WritableSignal<Set<Coord>> = signal(new Set());

    protected readonly lastMoveds: WritableSignal<Set<Coord>> = signal(new Set());

    protected readonly victoryCoords: WritableSignal<Set<Coord>> = signal(new Set());

    public constructor() {
        super('ConnectSix');
        this.aiConfig = {
            minimax: [{
                id: 'Alignment',
                name: $localize`Alignment`,
                heuristic: (): ConnectSixAlignmentHeuristic => new ConnectSixAlignmentHeuristic(),
                moveGenerator: (): ConnectSixMoveGenerator => new ConnectSixMoveGenerator(this.rules),
            }],
            mcts: [{
                id: 'default',
                name: $localize`MCTS`,
                moveGenerator: (): ConnectSixMoveGenerator => new ConnectSixMoveGenerator(this.rules),
            }],
        };
        this.encoder = ConnectSixMove.encoder;
    }

    public override async updateBoard(_triggerAnimation: boolean): Promise<void> {
        const state: TopologicGameState<FourStatePiece, Direction> = this.state();
        this.coordsAndContents.set(state.getCoordsAndContents());
        this.victoryCoords.set(new Set(
            ConnectSixRules.getHelper(this.config()).getVictoriousCoord(state),
        ));
    }

    public override async showLastMove(move: ConnectSixMove): Promise<void> {
        this.lastMoveds.set(move.coords);
    }

    public override hideLastMove(): void {
        this.lastMoveds.set(new Set());
    }

    @ClickHandler((coord: Coord) => '#click-' + coord.x + '-' + coord.y)
    public async onClick(coord: Coord): Promise<MGPValidation> {
        const config: ConnectSixConfig = this.config();
        const awaitedClicks: number = this.rules.getAwaitedDrops(this.state(), config);
        if (this.state().getPieceAt(coord).isPlayer()) {
            return this.cancelMove(RulesFailure.MUST_CLICK_ON_EMPTY_SQUARE());
        }
        if (this.droppedCoords().contains(coord)) {
            return this.cancelMove();
        }
        this.droppedCoords.set(this.droppedCoords().addElement(coord));
        if (this.droppedCoords().size() === awaitedClicks) {
            console.log('vous avez droppé', awaitedClicks);
            const move: ConnectSixMove = ConnectSixMove.of(this.droppedCoords().toList());
            return this.chooseMove(move);
        } else {
            console.log('seulement', this.droppedCoords().size());
            return MGPValidation.SUCCESS;
        }
    }

    protected readonly ownerMap: Signal<Table<PlayerOrNone>> = computed(() => {
        const owners: PlayerOrNone[][] = [];
        for (const coordAndContent of this.state().getCoordsAndContents()) {
            const y: number = coordAndContent.coord.y;
            while (owners.length <= y) {
                owners.push([]);
            }
            const x: number = coordAndContent.coord.x;
            while (owners[y].length <= x) {
                owners[y].push(PlayerOrNone.NONE);
            }
            owners[y][x] = coordAndContent.content.getPlayer();
        }
        return owners;
    });

    protected readonly spaceClasses: Signal<Table<ReadonlyArray<string>>> = computed(() => {
        return TableUtils.map(
            this.ownerMap(),
            (owner: PlayerOrNone, x: number, y: number) => {
                const coord: Coord = new Coord(x, y);
                const classes: string[] = [];
                if (this.droppedCoords().contains(coord)) {
                    classes.push(this.getPlayerClass(this.state().getCurrentPlayer()));
                    classes.push('highlighted-stroke');
                } else {
                    classes.push(this.getPlayerClass(owner));
                    if (this.victoryCoords().contains(coord)) {
                        classes.push('victory-stroke');
                    }
                    if (this.lastMoveds().contains(coord)) {
                        classes.push('last-move-stroke');
                    }
                }
                return classes;
            },
        );
    });

    public override cancelMoveAttempt(): void {
        this.droppedCoords.set(new Set());
    }

}
