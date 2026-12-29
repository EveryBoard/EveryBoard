/* eslint-disable max-lines-per-function */
import { EncoderTestUtils } from '@everyboard/lib/testing';

import { Coord } from '../../../jscaip/Coord';
import { Player } from '../../../jscaip/Player';
import { MoveTestUtils } from '../../../jscaip/tests/MoveTestUtils.spec';
import { EncapsuleMove } from '../EncapsuleMove';
import { EncapsuleMoveGenerator } from '../EncapsuleMoveGenerator';
import { EncapsulePiece } from '../EncapsulePiece';
import { EncapsuleRules } from '../EncapsuleRules';

describe('EncapsuleMove', () => {

    const piece: EncapsulePiece = EncapsulePiece.ofSizeAndPlayer(1, Player.ZERO);

    it('should construct valid moves with success', () => {
        expect(EncapsuleMove.ofDrop(piece, new Coord(2, 1))).toBeTruthy();
        expect(EncapsuleMove.ofMove(new Coord(1, 1), new Coord(2, 1))).toBeTruthy();
    });

    it('should throw when move has the same starting and landing coords', () => {
        expect(() => EncapsuleMove.ofMove(new Coord(2, 1), new Coord(2, 1))).toThrow();
    });

    describe('encoder', () => {

        it('should be bijective for first turn moves', () => {
            const rules: EncapsuleRules = EncapsuleRules.get();
            const moveGenerator: EncapsuleMoveGenerator = new EncapsuleMoveGenerator();
            MoveTestUtils.testFirstTurnMovesBijectivity(rules, moveGenerator, EncapsuleMove.encoder);
        });

        it('should be bijective for moves', () => {
            const move: EncapsuleMove = EncapsuleMove.ofMove(new Coord(1, 1), new Coord(2, 2));
            EncoderTestUtils.expectToHaveInverseEncodeAndDecode(EncapsuleMove.encoder, move);
        });

    });

    describe('equals', () => {

        it('should consider same move equal', () => {
            const moveA: EncapsuleMove = EncapsuleMove.ofDrop(piece, new Coord(0, 0));
            const moveB: EncapsuleMove = EncapsuleMove.ofDrop(piece, new Coord(0, 0));
            expect(moveA.equals(moveA)).toBeTrue();
            expect(moveA.equals(moveB)).toBeTrue();
        });

        it('should consider moves different due to different landing coord', () => {
            const moveA: EncapsuleMove = EncapsuleMove.ofDrop(piece, new Coord(0, 0));
            const moveB: EncapsuleMove = EncapsuleMove.ofDrop(piece, new Coord(0, 1));
            expect(moveA.equals(moveB)).toBeFalse();
        });

        it('should consider moves different due to different starting coord', () => {
            const moveA: EncapsuleMove = EncapsuleMove.ofMove(new Coord(0, 0), new Coord(2, 2));
            const moveB: EncapsuleMove = EncapsuleMove.ofMove(new Coord(0, 1), new Coord(2, 2));
            expect(moveA.equals(moveB)).toBeFalse();
        });

        it('should consider moves different due to different piece', () => {
            const otherPiece: EncapsulePiece = EncapsulePiece.ofSizeAndPlayer(2, Player.ZERO);
            const moveA: EncapsuleMove = EncapsuleMove.ofDrop(piece, new Coord(0, 0));
            const moveB: EncapsuleMove = EncapsuleMove.ofDrop(otherPiece, new Coord(0, 1));
            expect(moveA.equals(moveB)).toBeFalse();
        });

    });

    describe('toString', () => {

        it('should be defined', () => {
            expect(EncapsuleMove.ofDrop(piece, new Coord(2, 1)).toString()).toBeTruthy();
            expect(EncapsuleMove.ofMove(new Coord(1, 1), new Coord(2, 1)).toString()).toBeTruthy();
        });

    });

});
