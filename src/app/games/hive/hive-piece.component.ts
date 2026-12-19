import { NgClass } from '@angular/common';
import { AfterContentChecked, Component, input, InputSignal, ChangeDetectionStrategy } from '@angular/core';

import { Coord } from '@everyboard/games';
import { HivePiece } from '@everyboard/games/hive';

import { BaseGameComponent } from '../../components/game-components/base-game-component/BaseGameComponent';
import { HexaLayout } from '../../components/game-components/layout/HexaLayout';

@Component({
    selector: '[app-hive-piece]',
    templateUrl: './hive-piece.component.svg',
    styleUrls: ['../../components/game-components/game-component/game-component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NgClass],
})
export class HivePieceComponent extends BaseGameComponent implements AfterContentChecked {

    public readonly piece: InputSignal<HivePiece> = input.required<HivePiece>();
    public readonly x: InputSignal<number> = input.required<number>();
    public readonly y: InputSignal<number> = input.required<number>();
    public readonly hexaLayout: InputSignal<HexaLayout> = input.required<HexaLayout>();
    public readonly layer: InputSignal<number> = input.required<number>();
    public readonly pieceHeight: InputSignal<number> = input.required<number>();

    public hexaPoints: string = '';
    public pieceClass: string = '';
    public isoPointsLight: string = '';
    public isoPointsDark: string = '';
    public isoPointsStroke: string = '';
    public layerTransform: string = '';
    public hexaCenter: Coord = new Coord(0, 0);

    public ngAfterContentChecked(): void {
        // This needs to be done after every content check,
        // otherwise modifications to selected will not be properly propagated
        const coord: Coord = new Coord(this.x(), this.y());
        this.pieceClass = this.getPlayerClass(this.piece().owner);
        this.hexaPoints = this.hexaLayout().getHexaPoints();
        this.hexaCenter = new Coord(0, 0);
        const isoPoints: [Coord[], Coord[], Coord[]] = this.hexaLayout().getIsoPoints(coord, this.pieceHeight());
        const isoPointsSVG: string[] = isoPoints.map((coords: Coord[]) =>
            coords.map((c: Coord) => c.toSVGPoint()).join(' '));
        this.isoPointsLight = isoPointsSVG[0];
        this.isoPointsDark = isoPointsSVG[1];
        this.isoPointsStroke = isoPointsSVG[2];
        this.layerTransform = this.getSVGTranslation(0, -(this.layer() + 1) * this.pieceHeight());
    }

}
