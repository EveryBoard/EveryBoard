import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter, Route } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from './app.routes';
import { GameDefinition, GameInfo } from './components/normal-component/pick-game/GameInfo';
import { P4Component } from './games/p4/p4.component';

@Component({ template: '' })
class DestinationComponent {}

describe('Game resolution', () => {

    it('should provide all games to the demo page', async() => {
        const demo: Route = routes.find((route: Route) => route.path === 'demo')!;
        TestBed.configureTestingModule({
            providers: [provideRouter([{ path: demo.path, resolve: demo.resolve, component: DestinationComponent }])],
        });
        const harness: RouterTestingHarness = await RouterTestingHarness.create();
        await harness.navigateByUrl('/demo', DestinationComponent);
        const definitions: Map<string, GameDefinition> = harness.routeDebugElement!.injector
            .get(ActivatedRoute).snapshot.data['definitions'];
        expect([...definitions.keys()]).toEqual(GameInfo.getAllGames().map((game: GameInfo) => game.urlName));
    });

    it('should supply just the requested game on every game route and leave unknown games absent', async() => {
        const gameRoutes: Route[] = routes.filter((route: Route) => route.path?.includes(':game'))
            .map((route: Route) => ({ path: route.path, resolve: route.resolve, component: DestinationComponent }));
        TestBed.configureTestingModule({ providers: [provideRouter(gameRoutes)] });
        const harness: RouterTestingHarness = await RouterTestingHarness.create();
        for (const url of ['/local/P4/config', '/local/P4?width=5', '/play/P4', '/play/P4/id', '/tutorial/P4', '/local/Unknown']) {
            await harness.navigateByUrl(url, DestinationComponent);
            const definitions: Map<string, GameDefinition> = harness.routeDebugElement!.injector
                .get(ActivatedRoute).snapshot.data['definitions'];
            if (url === '/local/Unknown') {
                expect(definitions.size).toBe(0);
            } else {
                expect(definitions.size).withContext(url).toBe(1);
                expect(definitions.get('P4')?.component).withContext(url).toBe(P4Component);
            }
        }
    });
});
