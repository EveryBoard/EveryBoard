import { Location as AngularLocation } from '@angular/common';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter, Route, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from './app.routes';
import { BROWSER_LOCATION } from './components/normal-component/game-load-error/game-load-error.component';
import { GameDefinition, GameInfo } from './components/normal-component/pick-game/GameInfo';
import { HiveComponent } from './games/hive/hive.component';

@Component({ template: '' })
class DestinationComponent {}

describe('Game resolution', () => {

    it('should provide all games to the demo page', async() => {
        // Given the demo route with its production resolver
        const harness: RouterTestingHarness = await createGameRouter();

        // When the player opens the demo page
        await harness.navigateByUrl('/demo', DestinationComponent);

        // Then the destination receives every game in catalog order
        const definitions: Map<string, GameDefinition> = harness.routeDebugElement!.injector
            .get(ActivatedRoute).snapshot.data['definitions'];
        expect([...definitions.keys()]).toEqual(GameInfo.getAllGames().map((game: GameInfo) => game.urlName));
    });

    async function createGameRouter(): Promise<RouterTestingHarness> {
        const gameRoutes: Route[] = routes.filter((route: Route) => route.path?.includes(':game') || route.path === 'demo' || route.path === '')
            .map((route: Route) => ({ path: route.path, resolve: route.resolve, component: DestinationComponent }));
        gameRoutes.push(...routes.filter((route: Route) => route.path === 'game-load-error'));
        TestBed.configureTestingModule({ providers: [provideRouter(gameRoutes)] });
        return RouterTestingHarness.create();
    }

    for (const url of ['/local/Hive/config', '/local/Hive?width=5', '/play/Hive', '/play/Hive/id', '/tutorial/Hive']) {
        it(`should resolve only Hive for ${url}`, async() => {
            // Given the game routes with their production resolvers
            const harness: RouterTestingHarness = await createGameRouter();

            // When the player follows a link to Hive
            await harness.navigateByUrl(url, DestinationComponent);

            // Then the destination receives only the Hive definition
            const definitions: Map<string, GameDefinition> = harness.routeDebugElement!.injector
                .get(ActivatedRoute).snapshot.data['definitions'];
            expect(definitions.size).toBe(1);
            expect(definitions.get('Hive')?.component).toBe(HiveComponent);
        });
    }

    it('should offer recovery when a game cannot be downloaded', async() => {
        // Given Hive is unavailable
        const harness: RouterTestingHarness = await createGameRouter();
        spyOn(GameInfo.getByUrlName('Hive').get(), 'load').and.rejectWith(new Error('Download failed'));

        // When the player follows a tutorial link
        await harness.navigateByUrl('/tutorial/Hive');

        // Then the error offers retry and catalog actions
        expect(harness.routeNativeElement!.querySelector('[role="alert"]')?.textContent).toContain('Could not load the game.');
        expect(harness.routeNativeElement!.querySelector('#retry-game')?.textContent).toContain('Retry');
        expect(harness.routeNativeElement!.querySelector('#back-to-catalog')?.textContent).toContain('Back to catalog');
    });

    for (const url of ['/demo', '/play/Hive/match-42', '/local/Hive?width=5&height=6#board']) {
        it(`should reload the document at ${url} when the player retries`, async() => {
            // Given a failed download at the requested destination
            const browserLocation: jasmine.SpyObj<Location> = jasmine.createSpyObj<Location>('Location', ['reload']);
            TestBed.overrideProvider(BROWSER_LOCATION, { useValue: browserLocation });
            const harness: RouterTestingHarness = await createGameRouter();
            spyOn(GameInfo.getByUrlName('Hive').get(), 'load').and.rejectWith(new Error('Download failed'));
            await harness.navigateByUrl(url);

            // When the player retries
            harness.routeNativeElement!.querySelector<HTMLButtonElement>('#retry-game')!.click();

            // Then the browser reloads the original destination with a fresh module graph
            expect(TestBed.inject(AngularLocation).path(true)).toBe(url);
            expect(TestBed.inject(AngularLocation).getState()).toBeNull();
            expect(browserLocation.reload).toHaveBeenCalledTimes(1);
        });
    }

    it('should return to the catalog while the game is still unavailable', async() => {
        // Given a failed download on the local configuration page
        const harness: RouterTestingHarness = await createGameRouter();
        const download: jasmine.Spy = spyOn(GameInfo.getByUrlName('Hive').get(), 'load').and.rejectWith(new Error('Download failed'));
        await harness.navigateByUrl('/local/Hive/config');

        // When the player chooses the catalog
        harness.routeNativeElement!.querySelector<HTMLAnchorElement>('#back-to-catalog')!.click();
        await harness.fixture.whenStable();

        // Then the catalog opens without another download
        expect(TestBed.inject(Router).url).toBe('/');
        expect(download).toHaveBeenCalledTimes(1);
    });

    it('should leave the definition absent for an unknown game', async() => {
        // Given the game routes with their production resolvers
        const harness: RouterTestingHarness = await createGameRouter();

        // When the player follows a link to an unknown game
        await harness.navigateByUrl('/local/Unknown', DestinationComponent);

        // Then the destination can handle the missing game
        const definitions: Map<string, GameDefinition> = harness.routeDebugElement!.injector
            .get(ActivatedRoute).snapshot.data['definitions'];
        expect(definitions.size).toBe(0);
    });
});
