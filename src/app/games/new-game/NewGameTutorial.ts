import { NewGameRules } from '@everyboard/games/new-game';

import { Tutorial, TutorialStep } from '../../components/wrapper-components/tutorial-game-wrapper/TutorialStep';
import { TutorialStepMessage } from '../../components/wrapper-components/tutorial-game-wrapper/TutorialStepMessage';

export class NewGameTutorial extends Tutorial {
    /**
     * A tutorial is simply a list of `TutorialStep`s.
     * There are multiple kinds of tutorial steps:
     *   - `informational` only displays a state and a message
     *   - `anyMove` expects the user to perform any move
     *   - `fromMove` expects the user to perform a specific move
     *   - `forClick` expects the user to perform a specific click
     *   - `forPredicate` expects the user to perform a move that matches a given predicate
     */
    public tutorial: TutorialStep[] = [
        TutorialStep.informational(
            TutorialStepMessage.INITIAL_BOARD_AND_OBJECT_OF_THE_GAME(),
            $localize`This is the starting position. The game ends in a draw after 42 moves.`,
            NewGameRules.get().getInitialState(NewGameRules.get().getDefaultRulesConfig()),
        ),
    ];
}
