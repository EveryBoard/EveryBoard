/* eslint-disable max-lines-per-function */
import { DebugElement } from '@angular/core';
import { fakeAsync } from '@angular/core/testing';

import { Coord } from '@everyboard/games';
import { Player } from '@everyboard/games';
import { PlayerMap } from '@everyboard/games';
import { EncapsuleMove } from '@everyboard/games/encapsule';
import { EncapsulePiece } from '@everyboard/games/encapsule';
import { EncapsuleConfig, EncapsuleRules } from '@everyboard/games/encapsule';
import {
    EncapsuleRemainingPieces,
    EncapsuleSizeToNumberMap,
    EncapsuleSpace,
    EncapsuleState,
} from '@everyboard/games/encapsule';
import { EncapsuleFailure } from '@everyboard/games/encapsule';

import { ComponentTestUtils } from '../../../utils/tests/TestUtils.spec';
import { EncapsuleComponent } from '../encapsule.component';

describe('EncapsuleComponent', () => {

    let testUtils: ComponentTestUtils<EncapsuleComponent>;
    const rules: EncapsuleRules = EncapsuleRules.get();
    const defaultConfig: EncapsuleConfig = rules.getDefaultRulesConfig();

    const noMorePieces: EncapsuleRemainingPieces =
        PlayerMap.ofValues(new EncapsuleSizeToNumberMap(), new EncapsuleSizeToNumberMap());
    const smallDark: EncapsulePiece = EncapsulePiece.ofSizeAndPlayer(1, Player.ZERO);
    const mediumDark: EncapsulePiece = EncapsulePiece.ofSizeAndPlayer(2, Player.ZERO);
    const bigDark: EncapsulePiece = EncapsulePiece.ofSizeAndPlayer(3, Player.ZERO);
    const smallLight: EncapsulePiece = EncapsulePiece.ofSizeAndPlayer(1, Player.ONE);
    const mediumLight: EncapsulePiece = EncapsulePiece.ofSizeAndPlayer(2, Player.ONE);
    const bigLight: EncapsulePiece = EncapsulePiece.ofSizeAndPlayer(3, Player.ONE);
    const ___: EncapsuleSpace = EncapsuleSpace.EMPTY;
    const X__: EncapsuleSpace = ___.put(smallLight);
    const _X_: EncapsuleSpace = ___.put(mediumLight);
    const __X: EncapsuleSpace = ___.put(bigLight);
    const O__: EncapsuleSpace = ___.put(smallDark);
    const _O_: EncapsuleSpace = ___.put(mediumDark);
    const __O: EncapsuleSpace = ___.put(bigDark);
    const emptyBoard: EncapsuleSpace[][] = [
        [___, ___, ___],
        [___, ___, ___],
        [___, ___, ___],
    ];
    const P0Turn: number = 6;

    beforeEach(fakeAsync(async() => {
        testUtils = await ComponentTestUtils.forGame<EncapsuleComponent>('Encapsule');
    }));

    it('should create', () => {
        testUtils.expectToBeCreated();
    });

    describe('Ring Sub Circle Display', () => {

        function getRingOutsidesRadius(size: number): number {
            const circleElement: DebugElement = testUtils.findElement('#remaining-piece-size-' + size + '-PLAYER_ZERO > [app-ring] > circle:nth-child(1)');
            const ringsOutsideStrokeCircleRadius: number = Number.parseFloat(circleElement.attributes.r ?? '0');
            const ringsOutsideStrokeCircleStrokeWidth: number = Number.parseFloat(circleElement.attributes['stroke-width'] ?? '0');
            const actualRingsOutsideStrokeCircleOuterRadius: number =
                ringsOutsideStrokeCircleRadius + (ringsOutsideStrokeCircleStrokeWidth / 2);
            return actualRingsOutsideStrokeCircleOuterRadius;
        }

        function getStrokeWidth(size: number = 1): number {
            const circleElement: DebugElement = testUtils.findElement('#remaining-piece-size-' + size + '-PLAYER_ZERO > [app-ring] > circle:nth-child(1)');
            return Number.parseFloat(circleElement.attributes['stroke-width'] ?? '0');
        }

        it('should have the biggest circle of the biggest ring using the maximum available space', fakeAsync(async() => {
            // Given a board with standard config
            // When displaying it
            // Then it should use the maximum space avaible:
            //    - so we have rectangle that, standardly, are 100 width
            //    - those rectangle have a stroke width of 8
            //    - given the total available space inside the square 100 - 8 = 92
            //    - given the outisde radius of inner circle = 92 / 2 = 46
            //    - so, whatever the stroke width and radius are, the som of radius + (strokeWidth / 2) should be 46
            const actualRingsOutsideStrokeCircleOuterRadius: number = getRingOutsidesRadius(3);
            expect(actualRingsOutsideStrokeCircleOuterRadius).toBeCloseTo(46, 0.00000001);
        }));

        it('should have the biggest circle of the second biggest ring leave half its stroke between it and the biggest ring', fakeAsync(async() => {
            // Given a board with standard config
            // When displaying it
            // Then it should leave half its stroke between it and the biggest ring (hence, be 6 stroke smaller)
            const biggestRingOutsideRadius: number = getRingOutsidesRadius(3);
            const smallerRingOutsideRadius: number = getRingOutsidesRadius(2);
            const strokeWidth: number = getStrokeWidth();
            expect(biggestRingOutsideRadius - smallerRingOutsideRadius).toBe(6 * strokeWidth);
        }));

    });

    describe('First click', () => {

        it('should forbid clicking directly on the board without selecting a piece', fakeAsync(async() => {
            await testUtils.expectClickFailure('#click-0-0', EncapsuleFailure.INVALID_PIECE_SELECTED());
        }));

        it('should forbid selecting a piece that is not remaining', fakeAsync(async() => {
            await testUtils.setupState(new EncapsuleState(emptyBoard, P0Turn, noMorePieces, 3));

            testUtils.expectElementNotToExist('#remaining-piece-size-1-PLAYER_ZERO');
        }));

        it('should forbid selecting a piece from the other player', fakeAsync(async() => {
            const remainingPieces: EncapsuleRemainingPieces = rules.getEncapsulePieceMapFrom([0], [1]);
            await testUtils.setupState(new EncapsuleState(emptyBoard, P0Turn, remainingPieces, 3));

            await testUtils.expectClickFailure('#remaining-piece-size-1-PLAYER_ONE', EncapsuleFailure.NOT_DROPPABLE());
        }));

        it('should forbid moving from a space that the player is not controlling', fakeAsync(async() => {
            const board: EncapsuleSpace[][] = [
                [___, ___, ___],
                [_X_, ___, ___],
                [___, ___, ___],
            ];
            await testUtils.setupState(new EncapsuleState(board, P0Turn, noMorePieces, 3));

            await testUtils.expectClickFailure('#click-0-1', EncapsuleFailure.INVALID_PIECE_SELECTED());
        }));

        it('should select remaining piece that you clicked', fakeAsync(async() => {
            // Given any state with remaining pieces
            // When clicking on one of them
            await testUtils.expectClickSuccess('#remaining-piece-size-1-PLAYER_ZERO');

            // Then that piece should be selected
            testUtils.expectElementToHaveClass('#remaining-piece-size-1-PLAYER_ZERO > [app-ring] > circle:nth-child(2)', 'selected-stroke');
        }));

        it('should select starting coord when clicking on occupied coord', fakeAsync(async() => {
            // Given a board on which one piece is owned by current player
            const board: EncapsuleSpace[][] = [
                [___, ___, ___],
                [_X_, ___, ___],
                [___, ___, ___],
            ];
            await testUtils.setupState(new EncapsuleState(board, 1, noMorePieces, 3));

            // When clicking on this coord
            await testUtils.expectClickSuccess('#click-0-1');

            // Then it should be selected
            testUtils.expectElementToExist('#chosen-0-1');
        }));

    });

    describe('Second click', () => {

        it('should drop a piece on the board when selecting it and dropping it', fakeAsync(async() => {
            await testUtils.expectClickSuccess('#remaining-piece-size-1-PLAYER_ZERO');

            const piece: EncapsulePiece = EncapsulePiece.ofSizeAndPlayer(1, Player.ZERO);
            const move: EncapsuleMove = EncapsuleMove.ofDrop(piece, new Coord(0, 0));
            await testUtils.expectMoveSuccess('#click-0-0', move);
        }));

        it('should allow dropping a piece on a smaller one', fakeAsync(async() => {
            const board: EncapsuleSpace[][] = [
                [___, ___, ___],
                [X__, ___, ___],
                [___, ___, ___],
            ];
            const remainingPieces: EncapsuleRemainingPieces = rules.getEncapsulePieceMapFrom([0, 1], []);
            await testUtils.setupState(new EncapsuleState(board, P0Turn, remainingPieces, 3));
            await testUtils.expectClickSuccess('#remaining-piece-size-2-PLAYER_ZERO');

            const piece: EncapsulePiece = EncapsulePiece.ofSizeAndPlayer(2, Player.ZERO);
            const move: EncapsuleMove = EncapsuleMove.ofDrop(piece, new Coord(0, 1));
            await testUtils.expectMoveSuccess('#click-0-1', move);
        }));

        it('should forbid dropping a piece on a bigger one', fakeAsync(async() => {
            const board: EncapsuleSpace[][] = [
                [___, ___, ___],
                [_X_, ___, ___],
                [___, ___, ___],
            ];
            const remainingPieces: EncapsuleRemainingPieces = rules.getEncapsulePieceMapFrom([1], []);
            await testUtils.setupState(new EncapsuleState(board, P0Turn, remainingPieces, 3));
            await testUtils.expectClickSuccess('#remaining-piece-size-1-PLAYER_ZERO');

            const piece: EncapsulePiece = EncapsulePiece.ofSizeAndPlayer(1, Player.ZERO);
            const move: EncapsuleMove = EncapsuleMove.ofDrop(piece, new Coord(0, 1));
            await testUtils.expectMoveFailure('#click-0-1', EncapsuleFailure.INVALID_PLACEMENT(), move);
        }));

        it('should move a piece when clicking on the piece and clicking on its destination coord', fakeAsync(async() => {
            const board: EncapsuleSpace[][] = [
                [___, ___, ___],
                [_O_, ___, ___],
                [___, ___, ___],
            ];
            await testUtils.setupState(new EncapsuleState(board, P0Turn, noMorePieces, 3));

            await testUtils.expectClickSuccess('#click-0-1');

            const move: EncapsuleMove = EncapsuleMove.ofMove(new Coord(0, 1), new Coord(0, 2));
            await testUtils.expectMoveSuccess('#click-0-2', move);
        }));

        it('should allow moving a piece on top of a smaller one', fakeAsync(async() => {
            // Given a board with a selected piece movable on top of another one
            const board: EncapsuleSpace[][] = [
                [___, ___, ___],
                [_O_, __O, ___],
                [___, ___, ___],
            ];
            await testUtils.setupState(new EncapsuleState(board, P0Turn, noMorePieces, 3));
            await testUtils.expectClickSuccess('#click-1-1');

            // When moving the big piece atop the small one
            const move: EncapsuleMove = EncapsuleMove.ofMove(new Coord(1, 1), new Coord(0, 1));

            // Then it shoud work and the starting
            await testUtils.expectMoveSuccess('#click-0-1', move);
        }));

        it('should display moved piece', fakeAsync(async() => {
            // Given a board with a selected piece movable on top of another one
            const board: EncapsuleSpace[][] = [
                [___, ___, ___],
                [_O_, __O, ___],
                [___, ___, ___],
            ];
            await testUtils.setupState(new EncapsuleState(board, P0Turn, noMorePieces, 3));
            await testUtils.expectClickSuccess('#click-1-1');

            // When moving the big piece atop the small one
            const move: EncapsuleMove = EncapsuleMove.ofMove(new Coord(1, 1), new Coord(0, 1));
            await testUtils.expectMoveSuccess('#click-0-1', move);

            // Then landing coord should be "moved-fill"
            testUtils.expectElementToHaveClasses('#click-0-1', ['base', 'moved-fill']);
            testUtils.expectElementToHaveClasses('#click-1-1', ['base', 'moved-fill']);
        }));

        it('should forbid moving a piece on top of a bigger one', fakeAsync(async() => {
            const board: EncapsuleSpace[][] = [
                [___, ___, ___],
                [_O_, __O, ___],
                [___, ___, ___],
            ];
            await testUtils.setupState(new EncapsuleState(board, P0Turn, noMorePieces, 3));

            await testUtils.expectClickSuccess('#click-0-1');

            const move: EncapsuleMove = EncapsuleMove.ofMove(new Coord(0, 1), new Coord(1, 1));
            await testUtils.expectMoveFailure('#click-1-1', EncapsuleFailure.INVALID_PLACEMENT(), move);
        }));

        it('should forbid selecting a remaining piece when a move is being constructed', fakeAsync(async() => {
            const board: EncapsuleSpace[][] = [
                [___, ___, ___],
                [_O_, ___, ___],
                [___, ___, ___],
            ];
            const remainingPieces: EncapsuleRemainingPieces = rules.getEncapsulePieceMapFrom([1], []);
            await testUtils.setupState(new EncapsuleState(board, P0Turn, remainingPieces, 3));

            await testUtils.expectClickSuccess('#click-0-1');

            await testUtils.expectClickFailure('#remaining-piece-size-1-PLAYER_ZERO', EncapsuleFailure.END_YOUR_MOVE());
        }));

        it('should deselect piece when clicking a second time on it', fakeAsync(async() => {
            // Given any state with a remaining pieces selected
            await testUtils.expectClickSuccess('#remaining-piece-size-1-PLAYER_ZERO');

            // When clicking on it again
            await testUtils.expectClickFailure('#remaining-piece-size-1-PLAYER_ZERO');

            // Then that piece should be selected no more
            testUtils.expectElementNotToHaveClass('#remaining-piece-size-1-PLAYER_ZERO > g > circle:nth-child(2)', 'selected-stroke');
        }));

        it('should change select piece when clicking another', fakeAsync(async() => {
            // Given any state with a remaining pieces selected
            await testUtils.expectClickSuccess('#remaining-piece-size-1-PLAYER_ZERO');

            // When clicking on another one
            await testUtils.expectClickSuccess('#remaining-piece-size-2-PLAYER_ZERO');

            // Then that other piece should be selected
            testUtils.expectElementNotToHaveClass('#remaining-piece-size-1-PLAYER_ZERO > g > circle:nth-child(2)', 'selected-stroke');
            testUtils.expectElementToHaveClass('#remaining-piece-size-2-PLAYER_ZERO > g > circle:nth-child(2)', 'selected-stroke');
        }));

        it('should deselect starting coord when clicking on it again', fakeAsync(async() => {
            // Given a board on which one piece is owned by current player and one is selected
            const board: EncapsuleSpace[][] = [
                [___, ___, ___],
                [_X_, ___, ___],
                [___, ___, ___],
            ];
            await testUtils.setupState(new EncapsuleState(board, 1, noMorePieces, 3));
            await testUtils.expectClickSuccess('#click-0-1');

            // When clicking on this coord again
            await testUtils.expectClickFailure('#click-0-1');

            // Then it should no longer be selected, and component should not throw
            testUtils.expectElementNotToExist('#chosen-0-1');
        }));

    });

    describe('victory highlight', () => {

        it('should display victory highlight', fakeAsync(async() => {
            // Given a board with a victory
            const board: EncapsuleSpace[][] = [
                [_X_, ___, ___],
                [___, _X_, ___],
                [___, ___, _X_],
            ];

            // When displaying it
            await testUtils.setupState(new EncapsuleState(board, 1, noMorePieces, 3));

            // Then the victory coords should be highlighted
            testUtils.expectElementToExist('#victory-0-0');
            testUtils.expectElementToExist('#victory-1-1');
            testUtils.expectElementToExist('#victory-2-2');
            // And other coords should not be highlighted
            testUtils.expectElementNotToExist('#victory-1-0');
            testUtils.expectElementNotToExist('#victory-2-0');
            testUtils.expectElementNotToExist('#victory-0-1');
            testUtils.expectElementNotToExist('#victory-2-1');
            testUtils.expectElementNotToExist('#victory-0-2');
            testUtils.expectElementNotToExist('#victory-1-2');
        }));

        it(`should not display opponent's non-victory highlight`, fakeAsync(async() => {
            // Given a board with both players having 3 pieces aligned
            const remainingPieces: EncapsuleRemainingPieces = rules.getEncapsulePieceMapFrom([1, 1, 1], [1, 1, 1]);
            const board: EncapsuleSpace[][] = [
                [X__, _X_, __X],
                [O__, _O_, __O],
                [___, ___, ___],
            ];
            const state: EncapsuleState = new EncapsuleState(board, 9, remainingPieces, 3);

            // When displaying it
            await testUtils.setupState(state);

            // Then the victory coords should be highlighted only for winner
            testUtils.expectElementToExist('#victory-0-0');
            testUtils.expectElementToExist('#victory-1-0');
            testUtils.expectElementToExist('#victory-2-0');
            // And other coords should not be highlighted
            testUtils.expectElementNotToExist('#victory-0-1');
            testUtils.expectElementNotToExist('#victory-1-1');
            testUtils.expectElementNotToExist('#victory-2-1');
            testUtils.expectElementNotToExist('#victory-0-2');
            testUtils.expectElementNotToExist('#victory-1-2');
            testUtils.expectElementNotToExist('#victory-2-2');
        }));

    });

    describe('Custom Config', () => {

        it('should put remaining pieces around the board', fakeAsync(async() => {
            // Given a board with more size of pieces
            const customConfig: EncapsuleConfig = {
                ...defaultConfig,
                nbOfSizes: 5,
            };
            const state: EncapsuleState = rules.getInitialState(customConfig);

            // When displaying it
            await testUtils.setupState(state, customConfig);

            // Then each player's biggest remaining piece should be on their side of the board
            const playerZeroCenter: Coord = new Coord(0.5, 3.5);
            const playerOneCenter: Coord = new Coord(2.5, -0.5);
            const origin: Coord = new Coord(0, 0);
            const playerZeroConcreteCenter: Coord = origin.getNext(playerZeroCenter, 100);
            const playerOneConcreteCenter: Coord = origin.getNext(playerOneCenter, 100);
            expect(testUtils.getTransform('#remaining-piece-size-5-PLAYER_ZERO'))
                .toBe(`translate(${ playerZeroConcreteCenter.x }, ${ playerZeroConcreteCenter.y })`);
            expect(testUtils.getTransform('#remaining-piece-size-5-PLAYER_ONE'))
                .toBe(`translate(${ playerOneConcreteCenter.x }, ${ playerOneConcreteCenter.y })`);
        }));

    });

    describe('hideLastMove', () => {

        it('should hide last move when selecting a piece to drop', fakeAsync(async() => {
            // Given a state with a last move
            const board: EncapsuleSpace[][] = [
                [___, ___, ___],
                [_O_, ___, ___],
                [___, ___, ___],
            ];
            const previousMove: EncapsuleMove = EncapsuleMove.ofDrop(mediumDark, new Coord(0, 1));
            const remainingPieces: EncapsuleRemainingPieces = rules.getEncapsulePieceMapFrom([2, 1, 2], [2, 2, 2]);
            await testUtils.setupStateWithPreviousMove(
                new EncapsuleState(board, 1, remainingPieces, 3),
                rules.getInitialState(defaultConfig),
                previousMove,
            );
            testUtils.expectElementToHaveClass('#click-0-1', 'moved-fill');

            // When selecting any piece
            await testUtils.expectClickSuccess('#remaining-piece-size-1-PLAYER_ONE');

            // Then last move should be hidden
            testUtils.expectElementNotToHaveClass('#click-0-1', 'moved-fill');
        }));

    });

});
