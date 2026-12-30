/* eslint-disable max-lines-per-function */
import { fakeAsync } from '@angular/core/testing';

import { SimpleComponentTestUtils } from '../../../utils/tests/TestUtils.spec';

import { SettingsComponent } from './settings.component';

describe('SettingsComponent', () => {

    let testUtils: SimpleComponentTestUtils<SettingsComponent>;

    beforeEach(fakeAsync(async() => {
        localStorage.setItem('locale', 'en');
        localStorage.setItem('theme', 'light');
        spyOn(window, 'open').and.returnValue(null);
        testUtils = await SimpleComponentTestUtils.create(SettingsComponent);
        testUtils.detectChanges();
    }));
    afterEach(() => {
        localStorage.clear();
    });

    it('should show the saved language and theme without a warning', fakeAsync(() => {
        testUtils.expectDropdownOptionToBeSelected('#language', 'en');
        testUtils.expectDropdownOptionToBeSelected('#theme', 'light');
        testUtils.expectElementNotToExist('#language-change-warning');
    }));

    it('should warn before saving a different language or reloading', fakeAsync(() => {
        // When selecting another language
        testUtils.selectChildElementOfDropDown('#language', 'language_fr');

        // Then the selection awaits confirmation
        testUtils.expectDropdownOptionToBeSelected('#language', 'fr');
        testUtils.expectElementToExist('#language-change-warning');
        expect(localStorage.getItem('locale')).toBe('en');
        expect(localStorage.getItem('pendingLocale')).toBeNull();
        expect(window.open).not.toHaveBeenCalled();
    }));

    it('should save the selected language and reload the current page when choosing reload now', fakeAsync(async() => {
        // Given a deferred language change and a new selection
        localStorage.setItem('pendingLocale', 'en');
        testUtils.selectChildElementOfDropDown('#language', 'language_fr');

        // When choosing to reload now
        await testUtils.clickElement('#reload-with-language');

        // Then the new language replaces the deferred change
        expect(localStorage.getItem('locale')).toBe('fr');
        expect(localStorage.getItem('pendingLocale')).toBeNull();
        expect(window.open).toHaveBeenCalledOnceWith(window.location.href, '_self');
    }));

    it('should defer the selected language without reloading when choosing apply next time', fakeAsync(async() => {
        // Given another language has been selected
        testUtils.selectChildElementOfDropDown('#language', 'language_fr');

        // When choosing to apply the language next time
        await testUtils.clickElement('#apply-language-next-time');

        // Then the current language remains active until the next visit
        testUtils.expectElementNotToExist('#language-change-warning');
        expect(localStorage.getItem('locale')).toBe('en');
        expect(localStorage.getItem('pendingLocale')).toBe('fr');
        expect(window.open).not.toHaveBeenCalled();
    }));

    it('should restore the active language when cancelling the change', fakeAsync(async() => {
        // Given another language has been selected
        testUtils.selectChildElementOfDropDown('#language', 'language_fr');

        // When cancelling the language change
        await testUtils.clickElement('#cancel-language-change');

        // Then the original selection is restored without saving or reloading
        testUtils.expectElementNotToExist('#language-change-warning');
        testUtils.expectDropdownOptionToBeSelected('#language', 'en');
        expect(localStorage.getItem('locale')).toBe('en');
        expect(localStorage.getItem('pendingLocale')).toBeNull();
        expect(window.open).not.toHaveBeenCalled();
    }));

    it('should dismiss the warning when switching back to the active language', fakeAsync(() => {
        // Given a pending selection
        testUtils.selectChildElementOfDropDown('#language', 'language_fr');
        testUtils.expectElementToExist('#language-change-warning');

        // When selecting the active language again
        testUtils.selectChildElementOfDropDown('#language', 'language_en');

        // Then the warning disappears without saving or reloading
        testUtils.expectElementNotToExist('#language-change-warning');
        expect(localStorage.getItem('locale')).toBe('en');
        expect(localStorage.getItem('pendingLocale')).toBeNull();
        expect(window.open).not.toHaveBeenCalled();
    }));

    it('should save and apply the selected theme without reloading', fakeAsync(() => {
        // Given the light theme is active
        expect(document.documentElement.getAttribute('data-theme')).toBe('light');

        // When selecting the dark theme
        testUtils.selectChildElementOfDropDown('#theme', 'theme_dark');

        // Then the page uses the saved theme immediately
        expect(localStorage.getItem('theme')).toBe('dark');
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
        expect(window.open).not.toHaveBeenCalled();
    }));

});
