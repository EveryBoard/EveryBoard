/* eslint-disable max-lines-per-function */
import { fakeAsync, TestBed } from '@angular/core/testing';

import { Theme, ThemeService } from '../../../services/ThemeService';
import { SimpleComponentTestUtils } from '../../../utils/tests/TestUtils.spec';

import { PickGameComponent } from './pick-game.component';

describe('PickGameComponent', () => {

    let testUtils: SimpleComponentTestUtils<PickGameComponent>;

    beforeEach(fakeAsync(async() => {
        testUtils = await SimpleComponentTestUtils.create(PickGameComponent);
    }));

    it('should create', fakeAsync(async() => {
        expect(testUtils.getComponent()).toBeTruthy();
    }));

    it('should emit an event when a game has been selected', fakeAsync(async() => {
        spyOn(testUtils.getComponent().pickGame, 'emit').and.returnValue();

        await testUtils.clickElement('button:has(#image-P4)');

        expect(testUtils.getComponent().pickGame.emit)
            .toHaveBeenCalledWith('P4');
    }));

    it('should update game images when the theme changes', () => {
        // Given a pick-game component using the active theme
        const themeService: ThemeService = TestBed.inject(ThemeService);
        const newTheme: Theme = themeService.theme() === 'dark' ? 'light' : 'dark';
        testUtils.detectChanges();

        // When the active theme changes
        themeService.loadTheme(newTheme);
        testUtils.detectChanges();

        // Then game images use the new theme
        const image: HTMLImageElement = testUtils.findElement('#image-P4').nativeElement;
        expect(image.getAttribute('src')).toBe(`assets/images/${newTheme}/P4.png`);
    });

    it('should filter results based on typed characters', fakeAsync(async() => {
        // Given a pick-game page with games
        testUtils.detectChanges();
        const gamesBeforeFiltering: number = testUtils.findElements('.card').length;

        // When entering a search term, e.g., "Awale"
        testUtils.fillInput('#search-term', 'Awale');
        testUtils.detectChanges();

        // Then it should have filtered the games, and still contain e.g., Awale
        const gamesAfterFiltering: number = testUtils.findElements('.card').length;
        expect(gamesAfterFiltering).toBeLessThan(gamesBeforeFiltering);
        testUtils.expectElementToExist('#image-Awale');
        // but not e.g., Coerceo
        testUtils.expectElementNotToExist('#image-Coerceo');
    }));

    it('should not filter if search is empty', fakeAsync(async() => {
        // Given a pick-game page with games
        testUtils.detectChanges();
        const gamesBeforeFiltering: number = testUtils.findElements('.card').length;
        expect(gamesBeforeFiltering).toBeGreaterThan(0);

        // When filtering and then entering an empty search term
        testUtils.fillInput('#search-term', 'Awale');
        testUtils.detectChanges();
        testUtils.fillInput('#search-term', '');
        testUtils.detectChanges();

        // Then it should be back to show all games
        const gamesAfterFiltering: number = testUtils.findElements('.card').length;
        expect(gamesAfterFiltering).toEqual(gamesBeforeFiltering);
    }));

    it('should be insensitive to case', fakeAsync(async() => {
        // Given a pick-game page with games including Awale
        testUtils.expectElementToExist('#image-Awale');
        testUtils.detectChanges();

        // When entering a search mixing uppercase and lowercase
        testUtils.fillInput('#search-term', 'aWalE');
        testUtils.detectChanges();

        // Then it should not filter based on case
        testUtils.expectElementToExist('#image-Awale');
    }));

    it('should be insensitive to spaces', fakeAsync(async() => {
        // Given a pick-game page with games including Awale
        testUtils.expectElementToExist('#image-Awale');
        testUtils.detectChanges();

        // When entering a search with extra spaces
        testUtils.fillInput('#search-term', 'A wa le');
        testUtils.detectChanges();

        // Then it should not filter based on spaces
        testUtils.expectElementToExist('#image-Awale');
    }));

    it('should be insensitive to diacritics', fakeAsync(async() => {
        // Given a pick-game page with games including Awale
        testUtils.expectElementToExist('#image-Awale');
        testUtils.detectChanges();

        // When entering a search with diacritics
        testUtils.fillInput('#search-term', 'Àẃàlé');
        testUtils.detectChanges();

        // Then it should not filter based on spaces
        testUtils.expectElementToExist('#image-Awale');
    }));

    it('should also search in urlName', fakeAsync(async() => {
        // Given a pick-game page with games including P4
        testUtils.expectElementToExist('#image-P4');
        testUtils.detectChanges();

        // When entering a search for P4 (its urlName, different from the display name)
        testUtils.fillInput('#search-term', 'P4');
        testUtils.detectChanges();

        // Then it should find P4
        testUtils.expectElementToExist('#image-P4');
    }));

    it('should also show terms that are close', fakeAsync(async() => {
        // Given a pick-game page with games including "Lodestone"
        testUtils.expectElementToExist('#image-Lodestone');
        testUtils.detectChanges();

        // When entering a search for "Lolestone" (close but not exactly matching)
        testUtils.fillInput('#search-term', 'Lolestone');
        testUtils.detectChanges();

        // Then it should find Lodestone
        testUtils.expectElementToExist('#image-Lodestone');
    }));

});
