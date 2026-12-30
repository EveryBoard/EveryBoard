/* eslint-disable max-lines-per-function */
import { fakeAsync, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { SimpleComponentTestUtils } from '../../../utils/tests/TestUtils.spec';

import { TutorialGameCreationComponent } from './tutorial-game-creation.component';

describe('TutorialGameCreationComponent', () => {

    let testUtils: SimpleComponentTestUtils<TutorialGameCreationComponent>;

    beforeEach(async() => {
        testUtils = await SimpleComponentTestUtils.create(TutorialGameCreationComponent);
        testUtils.detectChanges();
    });

    it('should create and redirect to chosen game', fakeAsync(async() => {
        // Given a selection component
        const router: Router = TestBed.inject(Router);
        spyOn(router, 'navigate').and.resolveTo(true);

        // When picking a game
        await testUtils.clickElement('button:has(#image-Awale)');

        // Then the user is redirected to its tutorial
        expect(router.navigate).toHaveBeenCalledOnceWith(['/tutorial/', 'Awale']);
    }));
});
