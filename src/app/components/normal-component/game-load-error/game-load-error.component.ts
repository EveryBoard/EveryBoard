import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, UrlTree } from '@angular/router';

@Component({
    selector: 'app-game-load-error',
    changeDetection: ChangeDetectionStrategy.Eager,
    templateUrl: './game-load-error.component.html',
    imports: [RouterLink],
})
export class GameLoadErrorComponent {

    public readonly retryUrl: UrlTree = inject(Router).parseUrl(inject(Location).path(true));

}
