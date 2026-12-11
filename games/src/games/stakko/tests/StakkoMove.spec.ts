import { EncoderTestUtils } from '@everyboard/lib/testing';

import { Coord } from '../../../jscaip/Coord';
import { StakkoMove } from '../StakkoMove';

describe(StakkoMove.name, () => {

    describe('toString', () => {

        it('should be defined', () => {
            const move: StakkoMove = new StakkoMove(new Coord(0, 0), new Coord(1, 1), 3);
            expect(move.toString()).toBe('StakkMove((0, 0) -> (1, 1), 3)');
        });

    });

    describe('equals', () => {

        it('should return true for the same move', () => {
            const move: StakkoMove = new StakkoMove(new Coord(0, 0), new Coord(1, 1), 3);
            const identical: StakkoMove = new StakkoMove(new Coord(0, 0), new Coord(1, 1), 3);
            expect(move.equals(identical)).toBeTrue();
        });

        it('should return false for different moves', () => {
            const move: StakkoMove = new StakkoMove(new Coord(0, 0), new Coord(1, 1), 3);
            const differentStart: StakkoMove = new StakkoMove(new Coord(2, 2), new Coord(1, 1), 3);
            const differentEnd: StakkoMove = new StakkoMove(new Coord(0, 0), new Coord(4, 4), 3);
            const differentSubStackSize: StakkoMove = new StakkoMove(new Coord(0, 0), new Coord(1, 1), 4);
            expect(move.equals(differentStart)).toBeFalse();
            expect(move.equals(differentEnd)).toBeFalse();
            expect(move.equals(differentSubStackSize)).toBeFalse();
        });

    });

    describe('encoder', () => {

        it('should be bijective', () => {
            // We want to ensure that decoding an encoded move returns the same move.
            // Use `EncoderTestUtils.expectToBeBijective` for this.
            const moves: StakkoMove[] = [
                // Some of your moves
            ];
            for (const move of moves) {
                EncoderTestUtils.expectToBeBijective(StakkoMove.encoder, move);
            }
        });

    });

});
