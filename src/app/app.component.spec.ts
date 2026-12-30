import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppComponent } from './app.component';
import { ConfigureTestingModuleUtils } from './utils/tests/TestUtils.spec';

describe('AppComponent', () => {
    it('should create the app', async() => {
        await ConfigureTestingModuleUtils.configureTestingModule();
        const fixture: ComponentFixture<AppComponent> = TestBed.createComponent(AppComponent);
        const app: AppComponent = fixture.debugElement.componentInstance;
        expect(app).toBeTruthy();
    });

});
