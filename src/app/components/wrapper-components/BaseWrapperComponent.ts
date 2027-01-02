import { inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { RulesConfig } from '@everyboard/games';
import { GameState } from '@everyboard/games';
import { RulesConfigDescription } from '@everyboard/games';
import { MGPOptional, Utils } from '@everyboard/lib';

import { BaseComponent } from '../BaseComponent';
import { GameDefinition, GameInfo } from '../normal-component/pick-game/GameInfo';


export abstract class BaseWrapperComponent extends BaseComponent {

    protected readonly activatedRoute: ActivatedRoute = inject(ActivatedRoute);

    protected getGameUrlName(): string {
        return Utils.getNonNullable(this.activatedRoute.snapshot.paramMap.get('game'));
    }

    protected getGameName(): MGPOptional<string> {
        // May be empty if the game does not actually exist
        return GameInfo.getByUrlName(this.getGameUrlName()).map((info: GameInfo) => info.name);
    }

    protected getDefinition(): MGPOptional<GameDefinition> {
        const definitions: ReadonlyMap<string, GameDefinition> = this.activatedRoute.snapshot.data['definitions'];
        return MGPOptional.ofNullable(definitions.get(this.getGameUrlName()));
    }

    public getRulesConfigDescription(): RulesConfigDescription<RulesConfig> {
        return this.getDefinition().get().rules.getRulesConfigDescription();
    }

    public getStateProvider(): MGPOptional<(config: RulesConfig) => GameState> {
        return this.getDefinition().map((definition: GameDefinition) => {
            return (config: RulesConfig) => definition.rules.getInitialState(config);
        });
    }

}
