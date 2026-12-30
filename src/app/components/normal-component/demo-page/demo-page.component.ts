import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { GameNode } from '@everyboard/games';
import { AbstractNode } from '@everyboard/games';
import { Move } from '@everyboard/games';
import { AbstractRules } from '@everyboard/games';
import { RulesConfig } from '@everyboard/games';
import { GameState } from '@everyboard/games';
import { MGPFallible, MGPOptional } from '@everyboard/lib';

import { DemoNodeInfo, DemoCardWrapperComponent } from '../../wrapper-components/demo-card-wrapper/demo-card-wrapper.component';
import { TutorialStep } from '../../wrapper-components/tutorial-game-wrapper/TutorialStep';
import { GameDefinition } from '../pick-game/GameInfo';

@Component({
    selector: 'app-demo-page',
    templateUrl: './demo-page.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [ReactiveFormsModule, FormsModule, DemoCardWrapperComponent],
})
export class DemoPageComponent {

    private readonly definitions: ReadonlyMap<string, GameDefinition> = inject(ActivatedRoute).snapshot.data['definitions'];
    private readonly cdr: ChangeDetectorRef = inject(ChangeDetectorRef);

    public numberOfColumns: FormControl = new FormControl(5);

    public columns: DemoNodeInfo[][] = [];

    public constructor() {
        this.fillColumns(this.numberOfColumns.value);
        this.numberOfColumns.valueChanges.subscribe((columns: number) => {
            this.fillColumns(columns);
            this.cdr.detectChanges();
        });
    }

    public fillColumns(numberOfColumns: number): void {
        const demoNodes: DemoNodeInfo[] = this.getDemoNodes();
        let column: number = 0;
        let i: number = 0;
        this.columns = [];
        for (const node of demoNodes) {
            // We fill from right to left, one node per column at a time
            if (i < numberOfColumns) {
                // We need to create the columns the first time we access them
                this.columns.push([]);
            }
            this.columns[column].push(node);
            i++;
            column = (column + 1) % numberOfColumns;
        }
    }

    public getDemoNodes(): DemoNodeInfo[] {
        // Create a game card for each demo node of each game
        const demoNodes: DemoNodeInfo[] = [];
        for (const [urlName, definition] of this.definitions) {
            const steps: TutorialStep[] = definition.tutorial.tutorial;
            const rules: AbstractRules = definition.rules;
            const defaultConfig: RulesConfig = definition.getRulesConfig();
            for (const step of steps) {
                const nodeFromStep: DemoNodeInfo =
                    this.getNodeFromStep(step, rules, defaultConfig, urlName);
                demoNodes.push(nodeFromStep);
            }
        }
        return demoNodes;
    }

    private getNodeFromStep(
        step: TutorialStep,
        rules: AbstractRules,
        defaultConfig: RulesConfig,
        name: string,
    ): DemoNodeInfo {
        const state: GameState = step.state;
        const stepConfig: RulesConfig = step.config.getOrElse(defaultConfig);
        if (step.hasSolution()) {
            const solution: Move | string = step.getSolution();
            if (typeof solution === 'string') {
                return {
                    node: new GameNode(state),
                    config: stepConfig,
                    click: MGPOptional.of(solution),
                    title: step.title,
                    name,
                };
            } else {
                const move: Move = solution;
                const legalityStatus: MGPFallible<unknown> = rules.isLegal(move, state, stepConfig);
                const resultingState: GameState = rules.applyLegalMove(move, state, stepConfig, legalityStatus.get());
                const parent: AbstractNode = new GameNode(state);
                const node: AbstractNode = new GameNode(
                    resultingState,
                    MGPOptional.of(parent),
                    MGPOptional.of(move),
                );
                return {
                    node,
                    config: stepConfig,
                    click: MGPOptional.empty(),
                    title: step.title,
                    name,
                };
            }
        } else {
            return {
                node: new GameNode(state),
                config: stepConfig,
                click: MGPOptional.empty(),
                title: step.title,
                name,
            };
        }
    }

}
