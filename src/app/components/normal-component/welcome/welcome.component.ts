import {
    AfterViewChecked, ChangeDetectionStrategy, Component, ElementRef, Signal, inject, viewChild,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faNetworkWired, faDesktop, faBookOpen, IconDefinition } from '@fortawesome/free-solid-svg-icons';

import { MGPOptional, MGPValidation } from '@everyboard/lib';

import { CurrentGameService } from '../../../services/CurrentGameService';
import { MessageDisplayer } from '../../../services/MessageDisplayer';
import { ThemeService } from '../../../services/ThemeService';
import { GameInfo } from '../pick-game/GameInfo';
import { PickGameComponent } from '../pick-game/pick-game.component';

@Component({
    selector: 'app-welcome',
    templateUrl: './welcome.component.html',
    styles: [`
        dialog {
            width: auto;
            max-width: none;
            height: auto;
            max-height: none;
            border: 0;
            background: transparent;
        }

        dialog::backdrop {
            background: transparent;
        }
    `],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLink, FaIconComponent, PickGameComponent],
})
export class WelcomeComponent implements AfterViewChecked {

    public readonly router: Router = inject(Router);
    public readonly messageDisplayer: MessageDisplayer = inject(MessageDisplayer);
    public readonly currentGameService: CurrentGameService = inject(CurrentGameService);

    public readonly numberOfColumns: number = 5;
    public readonly games: GameInfo[][] = [];
    public readonly theme: 'dark' | 'light';
    public readonly iconOnlineGame: IconDefinition = faNetworkWired;
    public readonly iconLocalGame: IconDefinition = faDesktop;
    public readonly iconTutorial: IconDefinition = faBookOpen;

    public gameInfoDetails: MGPOptional<GameInfo> = MGPOptional.empty();

    private readonly gameInfoDialog: Signal<ElementRef<HTMLDialogElement> | undefined> =
        viewChild<ElementRef<HTMLDialogElement>>('gameInfoModal');

    public constructor()
    {
        this.theme = inject(ThemeService).getTheme();
        const allGames: GameInfo[] = GameInfo.getAllGames();
        let column: number = 0;
        for (let i: number = 0; i < allGames.length; i++) {
            if (i < this.numberOfColumns) {
                this.games.push([]);
            }
            this.games[column].push(allGames[i]);
            column = (column + 1) % this.numberOfColumns;
        }
    }

    public async createGame(game?: string): Promise<boolean> {
        const canCreateGame: MGPValidation = this.currentGameService.canUserCreate();
        if (canCreateGame.isSuccess()) {
            if (game == null) {
                return this.router.navigate(['/play']);
            } else {
                return this.router.navigate(['/play', game]);
            }
        } else {
            this.messageDisplayer.criticalMessage(canCreateGame.getReason());
            return false;
        }
    }

    public async createLocalGame(game: string): Promise<boolean> {
        return this.router.navigate(['/local', game, 'config']);
    }

    public createTutorial(game: string): Promise<boolean> {
        return this.router.navigate(['/tutorial', game]);
    }

    public pickGame(game: string): void {
        this.gameInfoDetails = GameInfo.getByUrlName(game);
    }

    public ngAfterViewChecked(): void {
        const dialog: HTMLDialogElement | undefined = this.gameInfoDialog()?.nativeElement;
        if (dialog != null && dialog.open === false) {
            dialog.showModal();
        }
    }

    public cancelInfo(event: Event): void {
        event.preventDefault(); // Let closeInfo() handle Escape instead of the browser.
        this.closeInfo();
    }

    public closeInfo(): void {
        this.gameInfoDialog()?.nativeElement.close();
        this.gameInfoDetails = MGPOptional.empty();
    }
}
