import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter, Route, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from './app.routes';
import { GameDefinition, GameInfo } from './components/normal-component/pick-game/GameInfo';
import { AbaloneComponent } from './games/abalone/abalone.component';
import { ApagosComponent } from './games/apagos/apagos.component';
import { BashniComponent } from './games/checkers/bashni/bashni.component';
import { InternationalCheckersComponent } from './games/checkers/international-checkers/international-checkers.component';
import { LascaComponent } from './games/checkers/lasca/lasca.component';
import { CoerceoComponent } from './games/coerceo/coerceo.component';
import { ConnectSixComponent } from './games/connect-six/connect-six.component';
import { ConspirateursComponent } from './games/conspirateurs/conspirateurs.component';
import { DiaballikComponent } from './games/diaballik/diaballik.component';
import { DiamComponent } from './games/diam/diam.component';
import { DvonnComponent } from './games/dvonn/dvonn.component';
import { EncapsuleComponent } from './games/encapsule/encapsule.component';
import { EpaminondasComponent } from './games/epaminondas/epaminondas.component';
import { GipfComponent } from './games/gipf/gipf.component';
import { GoComponent } from './games/gos/go/go.component';
import { HexagonalGoComponent } from './games/gos/hexagonal-go/hexagonal-go.component';
import { TriangularGoComponent } from './games/gos/triangular-go/triangular-go.component';
import { ZoomedGoComponent } from './games/gos/zoomed-go/zoomed-go.component';
import { HexodiaComponent } from './games/hexodia/hexodia.component';
import { HiveComponent } from './games/hive/hive.component';
import { KamisadoComponent } from './games/kamisado/kamisado.component';
import { LinesOfActionComponent } from './games/lines-of-action/lines-of-action.component';
import { LodestoneComponent } from './games/lodestone/lodestone.component';
import { AwaleComponent } from './games/mancala/awale/awale.component';
import { BaAwaComponent } from './games/mancala/ba-awa/ba-awa.component';
import { KalahComponent } from './games/mancala/kalah/kalah.component';
import { MartianChessComponent } from './games/martian-chess/martian-chess.component';
import { P4Component } from './games/p4/p4.component';
import { PentagoComponent } from './games/pentago/pentago.component';
import { PenteComponent } from './games/pente/pente.component';
import { PylosComponent } from './games/pylos/pylos.component';
import { QuartoComponent } from './games/quarto/quarto.component';
import { QuebecCastlesComponent } from './games/quebec-castles/quebec-castles.component';
import { QuixoComponent } from './games/quixo/quixo.component';
import { ReversiComponent } from './games/reversis/reversi/reversi.component';
import { ToricReversiComponent } from './games/reversis/toric-reversi/toric-reversi.component';
import { SaharaComponent } from './games/sahara/sahara.component';
import { SiamComponent } from './games/siam/siam.component';
import { SixComponent } from './games/six/six.component';
import { SquarzComponent } from './games/squarz/squarz.component';
import { BrandhubComponent } from './games/tafl/brandhub/brandhub.component';
import { HnefataflComponent } from './games/tafl/hnefatafl/hnefatafl.component';
import { TablutComponent } from './games/tafl/tablut/tablut.component';
import { TeekoComponent } from './games/teeko/teeko.component';
import { TrexoComponent } from './games/trexo/trexo.component';
import { YinshComponent } from './games/yinsh/yinsh.component';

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

    for (const [game, component] of Object.entries({
        P4: P4Component,
        Hive: HiveComponent,
        Go: GoComponent,
        HexagonalGo: HexagonalGoComponent,
        TriangularGo: TriangularGoComponent,
        ZoomedGo: ZoomedGoComponent,
        Reversi: ReversiComponent,
        ToricReversi: ToricReversiComponent,
        Bashni: BashniComponent,
        InternationalCheckers: InternationalCheckersComponent,
        Lasca: LascaComponent,
        Awale: AwaleComponent,
        BaAwa: BaAwaComponent,
        Kalah: KalahComponent,
        Brandhub: BrandhubComponent,
        Hnefatafl: HnefataflComponent,
        Tablut: TablutComponent,
        Abalone: AbaloneComponent,
        Apagos: ApagosComponent,
        Coerceo: CoerceoComponent,
        ConnectSix: ConnectSixComponent,
        Conspirateurs: ConspirateursComponent,
        Diaballik: DiaballikComponent,
        Diam: DiamComponent,
        Dvonn: DvonnComponent,
        Encapsule: EncapsuleComponent,
        Epaminondas: EpaminondasComponent,
        Gipf: GipfComponent,
        Hexodia: HexodiaComponent,
        Kamisado: KamisadoComponent,
        LinesOfAction: LinesOfActionComponent,
        Lodestone: LodestoneComponent,
        MartianChess: MartianChessComponent,
        Pentago: PentagoComponent,
        Pente: PenteComponent,
        Pylos: PylosComponent,
        Quarto: QuartoComponent,
        QuebecCastles: QuebecCastlesComponent,
        Quixo: QuixoComponent,
        Sahara: SaharaComponent,
        Siam: SiamComponent,
        Six: SixComponent,
        Squarz: SquarzComponent,
        Teeko: TeekoComponent,
        Trexo: TrexoComponent,
        Yinsh: YinshComponent,
    })) {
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

    it('should offer recovery if one game fails to load on the demo page', async() => {
        // Given one game in the catalog is unavailable
        const harness: RouterTestingHarness = await createGameRouter();
        spyOn(GameInfo.getByUrlName('Hive').get(), 'load').and.rejectWith(new Error('Download failed'));

        // When the player opens the demo page
        await harness.navigateByUrl('/demo');

        // Then the player can retry the demo
        expect(harness.routeNativeElement!.querySelector('#retry-game')?.getAttribute('href')).toBe('/demo');
    });

    for (const url of ['/play/Hive/match-42', '/local/Hive?width=5&height=6#board']) {
        it(`should retry the original destination for ${url}`, async() => {
            // Given the first download failed at the requested destination
            const harness: RouterTestingHarness = await createGameRouter();
            const game: GameInfo = GameInfo.getByUrlName('Hive').get();
            const download: jasmine.Spy = spyOn(game, 'load').and.rejectWith(new Error('Download failed'));
            await harness.navigateByUrl(url);

            // When the connection recovers and the player retries
            download.and.callThrough();
            harness.routeNativeElement!.querySelector<HTMLAnchorElement>('#retry-game')!.click();
            await harness.fixture.whenStable();

            // Then the exact destination receives the Hive definition
            expect(TestBed.inject(Router).url).toBe(url);
            const definitions: Map<string, GameDefinition> = harness.routeDebugElement!.injector
                .get(ActivatedRoute).snapshot.data['definitions'];
            expect(definitions.get('Hive')?.component).toBe(HiveComponent);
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
