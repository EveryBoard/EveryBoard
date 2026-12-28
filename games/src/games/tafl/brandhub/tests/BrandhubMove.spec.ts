import { MGPFallible } from '@everyboard/lib';

import { Coord } from '../../../../jscaip/Coord';
import { TaflFailure } from '../../TaflFailure';
import { BrandhubMove } from '../BrandhubMove';


describe('BrandhubMove', () => {

    describe('from', () => {

        it('should fail for invalid direction', () => {
            // Given a horse move, hence a wrong direction
            // When trying to create move
            const move: MGPFallible<BrandhubMove> = BrandhubMove.from(new Coord(0, 0), new Coord(2, 1));

            // Then it should fail
            expect(move).toEqual(MGPFallible.failure(TaflFailure.MOVE_MUST_BE_ORTHOGONAL()));
        });

    });

});
