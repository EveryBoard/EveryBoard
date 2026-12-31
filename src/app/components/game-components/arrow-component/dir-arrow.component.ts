import { Component, input, InputSignal, ChangeDetectionStrategy } from '@angular/core';

import { EightDirection } from '@everyboard/games';

import { BaseGameComponent } from '../base-game-component/BaseGameComponent';

import { Arrow } from './Arrow';

@Component({
    selector: '[app-dir-arrow]',
    templateUrl: './arrow.component.svg',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['../game-component/game-component.scss'],
})
export class DirArrowComponent extends BaseGameComponent {

    public readonly arrow: InputSignal<Arrow<EightDirection>> = input.required<Arrow<EightDirection>>();

}
