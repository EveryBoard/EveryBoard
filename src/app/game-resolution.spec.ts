import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter, Route } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from './app.routes';
import { GameDefinition, GameInfo } from './components/normal-component/pick-game/GameInfo';
import { HiveComponent } from './games/hive/hive.component';
import { P4Component } from './games/p4/p4.component';

@Component({ template: '' })
class DestinationComponent {}

describe('Game resolution', () => {

    it('should provide all games to the demo page', async() => {
        // Given the demo route with its production resolver
        const demo: Route = routes.find((route: Route) => route.path === 'demo')!;
        TestBed.configureTestingModule({
            providers: [provideRouter([{ path: demo.path, resolve: demo.resolve, component: DestinationComponent }])],
        });
        const harness: RouterTestingHarness = await RouterTestingHarness.create();

        // When the player opens the demo page
        await harness.navigateByUrl('/demo', DestinationComponent);

        // Then the destination receives every game in catalogue order
        const definitions: Map<string, GameDefinition> = harness.routeDebugElement!.injector
            .get(ActivatedRoute).snapshot.data['definitions'];
        expect([...definitions.keys()]).toEqual(GameInfo.getAllGames().map((game: GameInfo) => game.urlName));
    });

    async function createGameRouter(): Promise<RouterTestingHarness> {
        const gameRoutes: Route[] = routes.filter((route: Route) => route.path?.includes(':game'))
            .map((route: Route) => ({ path: route.path, resolve: route.resolve, component: DestinationComponent }));
        TestBed.configureTestingModule({ providers: [provideRouter(gameRoutes)] });
        return RouterTestingHarness.create();
    }

    for (const [game, component] of Object.entries({ P4: P4Component, Hive: HiveComponent })) {
        for (const url of [`/local/${game}/config`, `/local/${game}?width=5`, `/play/${game}`, `/play/${game}/id`, `/tutorial/${game}`]) {
            it(`should resolve only ${game} for ${url}`, async() => {
                // Given the game routes with their production resolvers
                const harness: RouterTestingHarness = await createGameRouter();

                // When the player follows a link to the selected game
                await harness.navigateByUrl(url, DestinationComponent);

                // Then the destination receives only the requested definition
                const definitions: Map<string, GameDefinition> = harness.routeDebugElement!.injector
                    .get(ActivatedRoute).snapshot.data['definitions'];
                expect(definitions.size).toBe(1);
                expect(definitions.get(game)?.component).toBe(component);
            });
        }
    }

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
