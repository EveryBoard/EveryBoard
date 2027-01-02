import { Location as AngularLocation } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, InjectionToken } from '@angular/core';
import { RouterLink } from '@angular/router';

export const BROWSER_LOCATION: InjectionToken<Location> = new InjectionToken<Location>('Browser location', {
    factory: () => window.location,
});

@Component({
    selector: 'app-game-load-error',
    changeDetection: ChangeDetectionStrategy.Eager,
    templateUrl: './game-load-error.component.html',
    imports: [RouterLink],
})
export class GameLoadErrorComponent {

    private readonly location: AngularLocation = inject(AngularLocation);
    private readonly browserLocation: Location = inject(BROWSER_LOCATION);

    public retry(): void {
        // Clear the saved error route so Angular starts at the visible URL after reload.
        this.location.replaceState(this.location.path(true));
        this.browserLocation.reload();
    }

}
