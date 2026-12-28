/* eslint-disable max-lines-per-function */
import { fakeAsync } from '@angular/core/testing';

import { Coord } from '@everyboard/games';
import { RulesFailure } from '@everyboard/games';
import { Table } from '@everyboard/games';
import { KamisadoColor } from '@everyboard/games/kamisado';
import { KamisadoMove } from '@everyboard/games/kamisado';
import { KamisadoPiece } from '@everyboard/games/kamisado';
import { KamisadoState } from '@everyboard/games/kamisado';
import { KamisadoFailure } from '@everyboard/games/kamisado';
import { MGPOptional } from '@everyboard/lib';

import { ComponentTestUtils } from '../../../utils/tests/TestUtils.spec';
import { KamisadoComponent } from '../kamisado.component';

describe('KamisadoComponent', () => {

    let testUtils: ComponentTestUtils<KamisadoComponent>;

    const _: KamisadoPiece = KamisadoPiece.EMPTY;
    const R: KamisadoPiece = KamisadoPiece.ZERO.RED;
    const G: KamisadoPiece = KamisadoPiece.ZERO.GREEN;
    const r: KamisadoPiece = KamisadoPiece.ONE.RED;
    const b: KamisadoPiece = KamisadoPiece.ONE.BROWN;
    const B: KamisadoPiece = KamisadoPiece.ZERO.BLUE;

    const o: KamisadoPiece = KamisadoPiece.ONE.ORANGE;
    const p: KamisadoPiece = KamisadoPiece.ONE.PURPLE;

    beforeEach(fakeAsync(async() => {
        testUtils = await ComponentTestUtils.forGame<KamisadoComponent>('Kamisado');
    }));

    it('should create', () => {
        testUtils.expectToBeCreated();
    });

    it('should remove chosen coord when calling updateBoard without move', fakeAsync(async() => {
        // Given the game component
        // When calling updateBoard
        await testUtils.getGameComponent().updateBoard(false);

        // Then the chosen piece should be absent, and nothing should be highlighted
        expect(testUtils.getGameComponent().chosen.isAbsent()).toBeTrue();
        testUtils.expectElementNotToExist('.highlight');
    }));

    it('should not allow to pass initially', fakeAsync(async() => {
        // Given the initial state
        // When displaying the board
        // Then the player cannot pass initially
        testUtils.expectPassToBeForbidden();
    }));

    it('should allow changing initial choice', fakeAsync(async() => {
        // Given a component where a piece has been selected
        await testUtils.expectClickSuccess('#click-0-7');

        // When clicking on a different piece from the same player
        await testUtils.expectClickSuccess('#click-1-7');

        // Then it should change the selected piece
        testUtils.expectElementToExist('#selected-piece-1-7');
    }));

    it('should allow deselecting initial choice', fakeAsync(async() => {
        // Given a component where a piece has been selected
        await testUtils.expectClickSuccess('#click-0-7'); // Select initial piece
        testUtils.expectElementToExist('.selected-data');
        testUtils.expectElementToExist('#selected-piece-0-7');

        // When clicking on the same piece
        await testUtils.expectClickFailure('#click-0-7');

        // Then it should be deselected
        testUtils.expectElementNotToExist('.selected-data');
    }));

    it('should allow to pass if stuck position', fakeAsync(async() => {
        // Given a board with a stuck piece being the one that has to move
        const board: Table<KamisadoPiece> = [
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [b, r, _, _, _, _, _, _],
            [R, G, _, _, _, _, _, _], // red is stuck
        ];
        const state: KamisadoState =
            new KamisadoState(6, KamisadoColor.RED, MGPOptional.of(new Coord(0, 7)), false, board);

        // When displaying the board
        await testUtils.setupState(state);

        // Then the player can pass
        await testUtils.expectPassSuccess(KamisadoMove.PASS);
    }));

    it('should forbid all click in stuck position and ask to pass', fakeAsync(async() => {
        // Given a board where the piece that must move is stuck
        const board: Table<KamisadoPiece> = [
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [b, r, _, _, _, _, _, _],
            [R, G, _, _, _, _, _, _], // red is stuck
        ];
        const state: KamisadoState =
            new KamisadoState(6, KamisadoColor.RED, MGPOptional.of(new Coord(0, 7)), false, board);
        await testUtils.setupState(state);

        // When clicking anywhere
        // Then it should fail and say that player must pass
        await testUtils.expectClickFailure('#click-1-7', RulesFailure.MUST_PASS());
    }));

    it('should forbid de-selecting a piece that is pre-selected', fakeAsync(async() => {
        // Given a state where the next piece to play is already selected for the player
        const board: Table<KamisadoPiece> = [
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _], // brown is stuck
            [R, _, _, _, _, _, _, _],
        ];
        const state: KamisadoState =
            new KamisadoState(6, KamisadoColor.RED, MGPOptional.of(new Coord(0, 7)), false, board);
        await testUtils.setupState(state);

        // When clicking on the piece to deselect it
        // Then it should fail
        await testUtils.expectClickFailure('#click-0-7', KamisadoFailure.PLAY_WITH_SELECTED_PIECE());
    }));

    it('should forbid selecting a piece if one is already pre-selected', fakeAsync(async() => {
        // Given a state where the next piece to play is already selected for the player
        const board: Table<KamisadoPiece> = [
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [R, G, _, _, _, _, _, _],
        ];
        const state: KamisadoState =
            new KamisadoState(6, KamisadoColor.RED, MGPOptional.of(new Coord(0, 7)), false, board);
        await testUtils.setupState(state);

        // When clicking on another of its pieces
        // Then it should fail
        await testUtils.expectClickFailure('#click-1-7', KamisadoFailure.PLAY_WITH_SELECTED_PIECE());
    }));

    it('should forbid moving to invalid location', fakeAsync(async() => {
        // Given a board (here, the initial board) with a selected piece
        await testUtils.expectClickSuccess('#click-0-7');

        // When trying to perform an invalid move
        const move: KamisadoMove = KamisadoMove.of(new Coord(0, 7), new Coord(5, 4));

        // Then the move should be illegal
        await testUtils.expectMoveFailure('#click-5-4', KamisadoFailure.DIRECTION_NOT_ALLOWED(), move);
    }));

    it('should forbid choosing an incorrect piece', fakeAsync(async() => {
        // Given a board (here, the initial board)
        // When clicking on an opponent's piece
        // Then it should fail
        await testUtils.expectClickFailure('#click-0-0', RulesFailure.MUST_CHOOSE_OWN_PIECE_NOT_OPPONENT());
    }));

    it('should not highlight selected piece if game has ended', fakeAsync(async() => {
        // Given a board where one player has won
        const board: Table<KamisadoPiece> = [
            [_, R, _, _, _, _, _, _],
            [_, _, r, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
        ];
        const state: KamisadoState =
            new KamisadoState(1, KamisadoColor.RED, MGPOptional.of(new Coord(2, 1)), false, board);

        // When displaying the board
        await testUtils.setupState(state);

        // Then the next selected piece should not be highlighted
        testUtils.expectElementNotToExist('.selected-data');
    }));

    it('should show last move when it is not a PASS', fakeAsync(async() => {
        // Given a board that has a last move
        const previousBoard: Table<KamisadoPiece> = [
            [_, o, p, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [R, B, _, _, _, _, _, _],
        ];
        const previousState: KamisadoState =
            new KamisadoState(0, KamisadoColor.RED, MGPOptional.of(new Coord(0, 7)), false, previousBoard);
        const previousMove: KamisadoMove = KamisadoMove.of(new Coord(0, 7), new Coord(0, 6));
        const board: Table<KamisadoPiece> = [
            [_, o, p, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [_, _, _, _, _, _, _, _],
            [R, _, _, _, _, _, _, _],
            [_, B, _, _, _, _, _, _],
        ];
        const state: KamisadoState =
            new KamisadoState(1, KamisadoColor.PURPLE, MGPOptional.of(new Coord(2, 0)), false, board);

        // When displaying it
        await testUtils.setupStateWithPreviousMove(state, previousState, previousMove);

        // Then it should display last move
        testUtils.expectElementToHaveClass('#last-move-start-0-7', 'last-move-stroke');
        testUtils.expectElementToHaveClass('#last-move-start-0-6', 'last-move-stroke');
    }));
});
