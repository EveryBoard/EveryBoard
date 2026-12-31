import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, InjectionToken } from '@angular/core';
import { RouterLink } from '@angular/router';

export const RELOAD_DOCUMENT: InjectionToken<() => void> = new InjectionToken<() => void>('Reload document', {
    factory: () => () => window.location.reload(),
});

@Component({
    selector: 'app-game-load-error',
    changeDetection: ChangeDetectionStrategy.Eager,
    templateUrl: './game-load-error.component.html',
    imports: [RouterLink],
})
export class GameLoadErrorComponent {

    private readonly location: Location = inject(Location);
    private readonly reloadDocument: () => void = inject(RELOAD_DOCUMENT);

    public retry(): void {
        // Clear the saved error route so Angular starts at the visible URL after reload.
        this.location.replaceState(this.location.path(true));
        this.reloadDocument();
    }

}
