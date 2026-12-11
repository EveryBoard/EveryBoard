import { Encoder } from '@everyboard/lib';

import { Coord } from '../../jscaip/Coord';
import { MoveCoordToCoord } from '../../jscaip/MoveCoordToCoord';

export class StakkoMove extends MoveCoordToCoord {

    public static encoder: Encoder<StakkoMove> = Encoder.tuple(
        [Coord.encoder, Coord.encoder, Encoder.identity<number>()],
        (move: StakkoMove): [Coord, Coord, number] => [move.getStart(), move.getEnd(), move.subStackSize],
        (f: [Coord, Coord, number]): StakkoMove => StakkoMove.from(f[0], f[1], f[2]),
    );

    public static from(start: Coord, end: Coord, subStackSize: number): StakkoMove {
        return new StakkoMove(start, end, subStackSize);
    }

    public constructor(
        start: Coord,
        end: Coord,
        public readonly subStackSize: number,
    ) {
        super(start, end);
    }

    public toString(): string {
        return `${ StakkoMove.name }(${ this.getStart().toString() } -> ${ this.getEnd().toString() }, ${ this.subStackSize })`;
    }

    public equals(other: StakkoMove): boolean {
        return this.getStart().equals(other.getStart()) &&
            this.getEnd().equals(other.getEnd()) &&
            this.subStackSize === other.subStackSize;
    }
}
