/* eslint-disable max-lines-per-function */
import { DebugElement } from '@angular/core';
import { fakeAsync, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { MGPValidation } from '@everyboard/lib';

import { CurrentGameService } from '../../../services/CurrentGameService';
import { Theme, ThemeService } from '../../../services/ThemeService';
import { expectValidRouting, expectValidRoutingLink, SimpleComponentTestUtils } from '../../../utils/tests/TestUtils.spec';
import { LocalGameConfigurationComponent } from '../../wrapper-components/local-game-configuration/local-game-configuration.component';
import { TutorialGameWrapperComponent } from '../../wrapper-components/tutorial-game-wrapper/tutorial-game-wrapper.component';
import { LobbyComponent } from '../lobby/lobby.component';
import { OnlineGameCreationComponent } from '../online-game-creation/online-game-creation.component';
import { OnlineGameSelectionComponent } from '../online-game-selection/online-game-selection.component';

import { WelcomeComponent } from './welcome.component';

describe('WelcomeComponent', () => {

    let testUtils: SimpleComponentTestUtils<WelcomeComponent>;

    beforeEach(fakeAsync(async() => {
        testUtils = await SimpleComponentTestUtils.create(WelcomeComponent);
        testUtils.detectChanges();
    }));

    it('should show the game picker', () => {
        testUtils.expectElementToExist('#search-term');
    });

    it('should update the selected game image when the theme changes', async() => {
        // Given a welcome page showing details for a game
        const themeService: ThemeService = TestBed.inject(ThemeService);
        const newTheme: Theme = themeService.theme() === 'dark' ? 'light' : 'dark';
        await testUtils.clickElement('button:has(#image-Awale)');

        // When the active theme changes
        themeService.loadTheme(newTheme);
        testUtils.detectChanges();

        // Then the selected game image uses the new theme
        const image: HTMLImageElement = testUtils.findElement('#gameInfoImage').nativeElement;
        expect(image.getAttribute('src')).toBe(`assets/images/${newTheme}/Awale.png`);
    });

    it('should redirect to lobby when clicking on the corresponding button', fakeAsync(async() => {
        const button: DebugElement = testUtils.findElement('#seeGameList');
        await expectValidRoutingLink(button, '/lobby', LobbyComponent);
    }));

    it('should redirect to part selection when clicking on the corresponding button', fakeAsync(async() => {
        const router: Router = TestBed.inject(Router);
        spyOn(router, 'navigate').and.resolveTo(true);

        await testUtils.clickElement('#createOnlineGame');

        await expectValidRouting(router, ['/play'], OnlineGameSelectionComponent);
    }));
    describe('game list', () => {

        it('should inherit the page text color in the game dialog', fakeAsync(async() => {
            // Given the welcome page from the test setup
            // When picking a game
            await testUtils.clickElement('button:has(#image-Awale)');

            // Then the dialog uses the theme's inherited text color
            testUtils.expectElementToHaveClass('#gameInfoModal', 'has-text-inherit');
        }));

        it('should move focus into the game dialog when it opens', fakeAsync(() => {
            // Given a focused game button
            const gameButton: HTMLButtonElement = testUtils.findElement('button:has(#image-Awale)').nativeElement;
            gameButton.focus();

            // When activating the game button
            gameButton.click();
            testUtils.detectChanges();

            // Then the dialog opens with focus on its close button
            const dialog: HTMLDialogElement = testUtils.findElement('#gameInfoModal').nativeElement;
            expect(dialog.open).toBeTrue();
            expect(document.activeElement).toBe(testUtils.findElement('#closeInfo').nativeElement);
        }));

        it('should restore focus to the game button when canceling the dialog', fakeAsync(() => {
            // Given a game dialog opened from a focused game button
            const gameButton: HTMLButtonElement = testUtils.findElement('button:has(#image-Awale)').nativeElement;
            gameButton.focus();
            gameButton.click();
            const dialog: HTMLDialogElement = testUtils.findElement('#gameInfoModal').nativeElement;

            // When canceling the dialog
            dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
            testUtils.detectChanges();

            // Then focus returns to the game button
            testUtils.expectElementNotToExist('#gameInfoModal');
            expect(document.activeElement).toBe(gameButton);
        }));

        it('should open a modal dialog when picking a game', fakeAsync(async() => {
            // Given that the page is loaded

            // When picking a game (from PickGameComponent)
            await testUtils.clickElement('button:has(#image-Awale)');

            // Then the modal dialog is shown
            testUtils.expectElementToExist('#gameInfoModal');
        }));

        it('should close the modal dialog when clicking anywhere on its background', fakeAsync(async() => {
            // Given that the modal dialog is shown for a game
            await testUtils.clickElement('button:has(#image-Awale)');

            // When clicking on its background
            await testUtils.clickElement('#modalBackground');

            // Then the modal dialog disappears
            testUtils.expectElementNotToExist('#gameInfoModal');
        }));
        it('should close the modal dialog when clicking anywhere on its close button', fakeAsync(async() => {
            // Given that the modal dialog is shown for a game
            await testUtils.clickElement('button:has(#image-Awale)');

            // When clicking on its close button
            await testUtils.clickElement('#closeInfo');

            // Then the modal dialog disappears
            testUtils.expectElementNotToExist('#gameInfoModal');
        }));

        it('should redirect to online game creation when clicking on the corresponding button', fakeAsync(async() => {
            // Given a welcome component
            // where ConnectedUserService tells us user can join a game
            const currentGameService: CurrentGameService = TestBed.inject(CurrentGameService);
            spyOn(currentGameService, 'canUserCreate').and.returnValue(MGPValidation.SUCCESS);
            const router: Router = TestBed.inject(Router);
            spyOn(router, 'navigate').and.resolveTo(true);

            // When clicking on the button to start a specific game
            await testUtils.clickElement('button:has(#image-Awale)'); // first pick the game
            await testUtils.clickElement('#play-online'); // then on the button
            testUtils.detectChanges();

            // Then there should have been a redirection to online-game-creation
            await expectValidRouting(router, ['/play', 'Awale'], OnlineGameCreationComponent);
        }));

        it('should not redirect to online game creation when clicking on the corresponding button while in a game', fakeAsync(async() => {
            // Given a welcome component
            // where ConnectedUserService tells us user cannot join a game
            const currentGameService: CurrentGameService = TestBed.inject(CurrentGameService);
            const error: string = `j'ai dit non!`;
            spyOn(currentGameService, 'canUserCreate').and.returnValue(MGPValidation.failure(error));
            const router: Router = TestBed.inject(Router);
            spyOn(router, 'navigate').and.resolveTo(true);

            // When clicking on the online-button of one game
            // Then the component should not have changed page and should toast the reason
            await testUtils.clickElement('button:has(#image-Awale)');
            await testUtils.expectToDisplayCriticalMessage(error, async() => {
                await testUtils.clickElement('#play-online');
            });
            expect(router.navigate).not.toHaveBeenCalled();
        }));

        it('should redirect to local game when clicking on the corresponding button', fakeAsync(async() => {
            // Given a welcome component
            const router: Router = TestBed.inject(Router);
            spyOn(router, 'navigate').and.resolveTo(true);

            // When picking a game and clicking on the "play offline" button
            await testUtils.clickElement('button:has(#image-Awale)');
            await testUtils.clickElement('#play-offline');
            testUtils.detectChanges();

            // Then we should be redirected to the game
            await expectValidRouting(router, ['/local', 'Awale', 'config'], LocalGameConfigurationComponent);
        }));

        it('should redirect to tutorial when clicking on the corresponding button', fakeAsync(async() => {
            // Given a welcome component
            const router: Router = TestBed.inject(Router);
            spyOn(router, 'navigate').and.resolveTo(true);

            // When picking a game and clicking on the "learn the rules" button
            await testUtils.clickElement('button:has(#image-Awale)');
            await testUtils.clickElement('#play-tutorial');

            await expectValidRouting(router, ['/tutorial', 'Awale'], TutorialGameWrapperComponent);
        }));

        it('should not redirect to part selection when clicking on the corresponding button while already playing', fakeAsync(async() => {
            // Given a welcome component
            // where ConnectedUserService tells us user cannot join a game
            const currentGameService: CurrentGameService = TestBed.inject(CurrentGameService);
            const error: string = `j'ai dit non!`;
            spyOn(currentGameService, 'canUserCreate').and.returnValue(MGPValidation.failure(error));
            const router: Router = TestBed.inject(Router);
            spyOn(router, 'navigate').and.resolveTo(true);

            await testUtils.expectToDisplayCriticalMessage(error, async() => {
                // When clicking the welcome page's online game button
                await testUtils.clickElement('#createOnlineGame');
            });

            // Then the reason is shown and the user stays on the welcome page
            expect(router.navigate).not.toHaveBeenCalled();
        }));

    });

});
