import { Encoder, MGPFallible } from '@everyboard/lib';
import { EncoderTestUtils } from '@everyboard/lib/testing';

import { Coord } from '../Coord';
import { MoveCoord } from '../MoveCoord';

class MyMoveCoord extends MoveCoord {
    public toString(): string {
        return 'MyMoveCoord';
    }
}

describe('MoveCoord', () => {
    describe('encoder', () => {
        it('should be bijective', () => {
            const encoder: Encoder<MyMoveCoord> =
                MoveCoord.getFallibleEncoder((coord: Coord) => MGPFallible.success(new MyMoveCoord(coord.x, coord.y)));
            EncoderTestUtils.expectToHaveInverseEncodeAndDecode(encoder, new MyMoveCoord(2, 2));
        });
    });

});
