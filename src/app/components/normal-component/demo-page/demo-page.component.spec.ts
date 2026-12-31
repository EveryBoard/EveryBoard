import { DebugElement } from '@angular/core';
import { fakeAsync, tick } from '@angular/core/testing';

import { ActivatedRouteStub, SimpleComponentTestUtils } from '../../../utils/tests/TestUtils.spec';
import { DemoNodeInfo } from '../../wrapper-components/demo-card-wrapper/demo-card-wrapper.component';
import { GameInfo } from '../pick-game/GameInfo';

import { DemoPageComponent } from './demo-page.component';

describe('DemoPageComponent', () => {

    let route: ActivatedRouteStub;
    let testUtils: SimpleComponentTestUtils<DemoPageComponent>;

    beforeEach(fakeAsync(async() => {
        route = new ActivatedRouteStub();
        route.snapshot.data.definitions = await GameInfo.resolveAll();
        testUtils = await SimpleComponentTestUtils.create(DemoPageComponent, route);
        testUtils.detectChanges();
    }));

    it('should create', fakeAsync(() => {
        expect(testUtils.getComponent()).toBeTruthy();
    }));

    it('should display demo nodes', () => {
        const numberOfDemos: number = testUtils.findElements('app-demo-card').length;
        expect(numberOfDemos)
            .withContext('app-demo-card should be present')
            .toBeGreaterThan(0);
    });

    it('should not have node whose parent is themself', () => {
        const demoNodeInfos: DemoNodeInfo[] = testUtils.getComponent().getDemoNodes();
        const nodeWithParentBeingThemselvesExist: boolean = demoNodeInfos.some((demoNode: DemoNodeInfo) => {
            return demoNode.node.parent.isPresent() &&
                   demoNode.node.gameState.turn === demoNode.node.parent.get().gameState.turn;
        });
        expect(nodeWithParentBeingThemselvesExist)
            .withContext('There should not be node whose parent is themself')
            .toBeFalse();
    });

    it('should keep all resolved demo cards when changing the column count', fakeAsync(() => {
        // Given the demo page has already resolved its games and the catalogue is now empty
        const expectedTitles: string[] = [];
        for (const definition of route.snapshot.data.definitions.values()) {
            for (const step of definition.tutorial.tutorial) {
                expectedTitles.push(step.title);
            }
        }
        spyOn(GameInfo, 'getAllGames').and.returnValue([]);

        // When the player changes the layout with the slider
        testUtils.fillInput('input[type=range]', '3');
        testUtils.detectChanges();
        tick(1);

        // Then every resolved tutorial step still has a card
        const titles: string[] = testUtils.findElements('.card-header-title')
            .map((element: DebugElement) => element.nativeElement.textContent);
        expect(titles.sort()).toEqual(expectedTitles.sort());
    }));

    it('should adapt the number of columns upon change', fakeAsync(() => {
        // Given a demo page component
        // When changing the number of columns
        const newNumberOfColumns: number = 3;
        testUtils.getComponent().numberOfColumns.setValue(newNumberOfColumns);
        testUtils.detectChanges();
        tick(1);

        // Then the right number of columns should have been regenerated
        expect(testUtils.findElements('.column').length).toBe(newNumberOfColumns);
    }));

});
