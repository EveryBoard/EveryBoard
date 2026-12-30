import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { AppComponent } from './app.component';
import { ConfigureTestingModuleUtils, SimpleComponentTestUtils } from './utils/tests/TestUtils.spec';

describe('AppComponent', () => {
    it('should create the app', async() => {
        await ConfigureTestingModuleUtils.configureTestingModule();
        const fixture: ComponentFixture<AppComponent> = TestBed.createComponent(AppComponent);
        const app: AppComponent = fixture.debugElement.componentInstance;
        expect(app).toBeTruthy();
    });

    it('should keep the local game search when opening and closing settings', async() => {
        // Given a player searching for a local game
        const testUtils: SimpleComponentTestUtils<AppComponent> = await SimpleComponentTestUtils.create(AppComponent);
        await TestBed.inject(Router).navigateByUrl('/local');
        testUtils.fillInput('#search-term', 'Awale');

        // When opening and closing settings
        await testUtils.clickElement('#settings');
        testUtils.expectElementToExist('#settings-modal');
        expect(testUtils.findElement('#search-term').nativeElement.value).toBe('Awale');
        await testUtils.clickElement('#close-settings');

        // Then the search and its filtered results are still there
        testUtils.expectElementNotToExist('#settings-modal');
        expect(testUtils.findElement('#search-term').nativeElement.value).toBe('Awale');
        testUtils.expectElementToExist('#image-Awale');
        testUtils.expectElementNotToExist('#image-Coerceo');
    });
});
