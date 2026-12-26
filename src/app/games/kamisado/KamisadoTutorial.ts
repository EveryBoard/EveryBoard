import { Coord } from '@everyboard/games';
import { KamisadoColor } from '@everyboard/games/kamisado';
import { KamisadoMove } from '@everyboard/games/kamisado';
import { KamisadoPiece } from '@everyboard/games/kamisado';
import { KamisadoRules } from '@everyboard/games/kamisado';
import { KamisadoState } from '@everyboard/games/kamisado';
import { MGPOptional } from '@everyboard/lib';

import { Tutorial, TutorialStep } from '../../components/wrapper-components/tutorial-game-wrapper/TutorialStep';
import { TutorialStepMessage } from '../../components/wrapper-components/tutorial-game-wrapper/TutorialStepMessage';

const __: KamisadoPiece = KamisadoPiece.EMPTY;
const or: KamisadoPiece = KamisadoPiece.ZERO.ORANGE;
const Or: KamisadoPiece = KamisadoPiece.ONE.ORANGE;
const bl: KamisadoPiece = KamisadoPiece.ZERO.BLUE;
const Bl: KamisadoPiece = KamisadoPiece.ONE.BLUE;
const pu: KamisadoPiece = KamisadoPiece.ZERO.PURPLE;
const Pu: KamisadoPiece = KamisadoPiece.ONE.PURPLE;
const pi: KamisadoPiece = KamisadoPiece.ZERO.PINK;
const Pi: KamisadoPiece = KamisadoPiece.ONE.PINK;
const ye: KamisadoPiece = KamisadoPiece.ZERO.YELLOW;
const Ye: KamisadoPiece = KamisadoPiece.ONE.YELLOW;
const re: KamisadoPiece = KamisadoPiece.ZERO.RED;
const Re: KamisadoPiece = KamisadoPiece.ONE.RED;
const gr: KamisadoPiece = KamisadoPiece.ZERO.GREEN;
const Gr: KamisadoPiece = KamisadoPiece.ONE.GREEN;
const br: KamisadoPiece = KamisadoPiece.ZERO.BROWN;
const Br: KamisadoPiece = KamisadoPiece.ONE.BROWN;

export class KamisadoTutorial extends Tutorial {

    public tutorial: TutorialStep[] = [
        TutorialStep.informational(
            TutorialStepMessage.OBJECT_OF_THE_GAME(),
            $localize`At Kamisado, there are two ways to win the game:
        either by moving one of your pieces on the opponent's starting line,
        or by forcing the opponent to make a move that blocks the entire game.
        Here, Dark wins because its green piece is on Light's starting line, on the top left.`,
            new KamisadoState(3, KamisadoColor.ORANGE, MGPOptional.of(new Coord(0, 2)), false, [
                [gr, Bl, Pu, Pi, Ye, Re, Gr, Br],
                [__, __, __, __, __, __, __, __],
                [Or, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, __, __],
                [br, __, re, ye, pi, pu, bl, or],
            ]),
        ).withPreviousMove(KamisadoRules.get(), KamisadoMove.of(new Coord(1, 1), new Coord(0, 0)), new KamisadoState(
            2,
            KamisadoColor.GREEN,
            MGPOptional.of(new Coord(1, 1)),
            false,
            [
                [__, Bl, Pu, Pi, Ye, Re, Gr, Br],
                [__, gr, __, __, __, __, __, __],
                [Or, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, __, __],
                [br, __, re, ye, pi, pu, bl, or],
            ],
        ), {}),
        TutorialStep.anyMove(
            $localize`Initial board and initial move`,
            $localize`Here is the initial board.
        At Kamisado, pieces can only move forward, vertically or diagonally.
        You're playing first, with dark pieces, you can make your first move.<br/><br/>
        You're playing Dark, click on the piece of your choice and click on a landing square.`,
            KamisadoRules.get().getInitialState(),
            KamisadoMove.of(new Coord(7, 7), new Coord(3, 3)),
            $localize`Perfect! Note that each of your piece has a different color.`,
        ),
        TutorialStep.fromMove(
            $localize`Moving`,
            $localize`Let us now consider the move of Light, after the blue piece has been moved by Dark.
        All moves after the initial move must be made from the piece that corresponds to the color
        of the square upon which the last move ended.
        Here, the last move ended on the pink square, hence the pink piece must move.
        It is already selected, you do not have to click on it.<br/><br/>
        You're playing Light, move your piece on a blue square.`,
            new KamisadoState(1, KamisadoColor.PINK, MGPOptional.of(new Coord(3, 0)), false, [
                [Or, Bl, Pu, Pi, Ye, Re, Gr, Br],
                [__, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, bl, __],
                [__, __, __, __, __, __, __, __],
                [br, gr, re, ye, pi, pu, __, or],
            ]),
            [
                KamisadoMove.of(new Coord(3, 0), new Coord(3, 6)),
                KamisadoMove.of(new Coord(3, 0), new Coord(4, 1)),
            ],
            TutorialStepMessage.CONGRATULATIONS(),
            $localize`You have not moved your pink piece on a blue square!`,
        ).withPreviousMove(KamisadoRules.get(), KamisadoMove.of(new Coord(6, 7), new Coord(6, 5)), new KamisadoState(
            0,
            KamisadoColor.BLUE,
            MGPOptional.of(new Coord(6, 7)),
            false,
            [
                [Or, Bl, Pu, Pi, Ye, Re, Gr, Br],
                [__, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, __, __],
                [br, gr, re, ye, pi, pu, bl, or],
            ],
        ), {}),
        TutorialStep.informational(
            $localize`Stuck situation`,
            $localize`Dark moved to another pink square, hence you have to move your pink piece again.
        However, your pink piece is stuck! In this case, you must pass your turn.
        Dark will now have to play by moving its pink piece.`,
            new KamisadoState(1, KamisadoColor.PINK, MGPOptional.of(new Coord(3, 6)), false, [
                [Or, Bl, Pu, __, Ye, Re, Gr, Br],
                [__, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, __, bl],
                [__, __, __, __, __, __, __, __],
                [__, __, __, Pi, __, __, __, __],
                [br, gr, re, ye, pi, pu, __, or],
            ]),
        ).withPreviousMove(KamisadoRules.get(), KamisadoMove.of(new Coord(6, 5), new Coord(7, 4)), new KamisadoState(
            0,
            KamisadoColor.BLUE,
            MGPOptional.of(new Coord(6, 5)),
            false,
            [
                [Or, Bl, Pu, __, Ye, Re, Gr, Br],
                [__, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, bl, __],
                [__, __, __, Pi, __, __, __, __],
                [br, gr, re, ye, pi, pu, __, or],
            ],
        ), {}),
        TutorialStep.fromMove(
            $localize`Victory by blocking`,
            $localize`If neither player can move the required color, the last player to move a piece loses.<br/><br/>
        You play Light. Where can you move your blue piece to force Dark to block the game?`,
            new KamisadoState(5, KamisadoColor.BLUE, MGPOptional.of(new Coord(1, 0)), false, [
                [__, Bl, Pu, Pi, Ye, Re, __, Br],
                [__, __, __, ye, pi, __, __, __],
                [__, __, or, __, __, __, __, __],
                [__, __, __, __, __, __, __, __],
                [Or, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, Gr, __],
                [__, __, __, __, __, __, __, __],
                [br, gr, re, __, __, pu, bl, __],
            ]),
            [KamisadoMove.of(new Coord(1, 0), new Coord(1, 1))],
            $localize`Well played! You landed on orange. Dark can only move the orange piece one square forward, onto pink.
        Neither pink piece can move, so Dark loses as the last player to move a piece.`,
            TutorialStepMessage.FAILED_TRY_AGAIN(),
        ).withPreviousMove(KamisadoRules.get(), KamisadoMove.of(new Coord(4, 7), new Coord(4, 1)), new KamisadoState(
            4,
            KamisadoColor.PINK,
            MGPOptional.of(new Coord(4, 7)),
            false,
            [
                [__, Bl, Pu, Pi, Ye, Re, __, Br],
                [__, __, __, ye, __, __, __, __],
                [__, __, or, __, __, __, __, __],
                [__, __, __, __, __, __, __, __],
                [Or, __, __, __, __, __, __, __],
                [__, __, __, __, __, __, Gr, __],
                [__, __, __, __, __, __, __, __],
                [br, gr, re, __, pi, pu, bl, __],
            ],
        ), {}),
    ];
}
