import { DebugElement } from '@angular/core';
import { fakeAsync, tick } from '@angular/core/testing';

import { ActivatedRouteStub, SimpleComponentTestUtils } from '../../../utils/tests/TestUtils.spec';
import { DemoNodeInfo } from '../../wrapper-components/demo-card-wrapper/demo-card-wrapper.component';
import { GameInfo } from '../pick-game/GameInfo';

import { DemoPageComponent } from './demo-page.component';

describe('DemoPageComponent', () => {

    let expectedTitles: string[];
    let testUtils: SimpleComponentTestUtils<DemoPageComponent>;

    beforeEach(fakeAsync(async() => {
        const route: ActivatedRouteStub = new ActivatedRouteStub();
        route.snapshot.data.definitions = await GameInfo.resolveAll();
        expectedTitles = [];
        for (const definition of route.snapshot.data.definitions.values()) {
            for (const step of definition.tutorial.tutorial) {
                expectedTitles.push(step.title);
            }
        }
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
        spyOn(GameInfo, 'getAllGames').and.returnValue([]);
        testUtils.fillInput('input[type=range]', '3');
        testUtils.detectChanges();
        tick(1);

        expect(testUtils.findElements('.column').length).toBe(3);
        const titles: string[] = testUtils.findElements('.card-header-title')
            .map((element: DebugElement) => element.nativeElement.textContent);
        expect(titles.sort()).toEqual(expectedTitles.sort());
    }));

});
