import { MGPOptional, Set } from '@everyboard/lib';

import { Coord } from '../Coord';
import { Direction } from '../direction/Direction';
import { Topology } from '../topology/Topology';

import { TopologicBoardShape } from './TopologicBoardShape';

export class ToricBoardShape<D extends Direction> extends TopologicBoardShape<D> {

    public constructor(
        public readonly width: number,
        public readonly height: number,
        topology: Topology<D>,
    ) {
        super(topology);
    }

    public getCenters(): Coord[] {
        return [
            new Coord(
                Math.floor(this.width / 2),
                Math.floor(this.height / 2),
            ),
        ];
    }

    public getAllCoords(): Coord[] {
        const coords: Coord[] = [];
        for (let x: number = 0; x < this.width; x++) {
            for (let y: number = 0; y < this.height; y++) {
                coords.push(new Coord(x, y));
            }
        }
        return coords;
    }

    public isOnBoard(coord: Coord): boolean {
        return 0 <= coord.x && coord.x < this.width &&
               0 <= coord.y && coord.y < this.height;
    }

    public isNotOnBoard(coord: Coord): boolean {
        return coord.x < 0 ||
               coord.y < 0 ||
               this.width <= coord.x ||
               this.height <= coord.y;
    }

    private torifyCoord(coord: Coord): Coord {
        const x: number = ((coord.x % this.width) + this.width) % this.width;
        const y: number = ((coord.y % this.height) + this.height) % this.height;
        return new Coord(x, y);
    }

    public override getNextCoord(coord: Coord, direction: D, distance: number): MGPOptional<Coord> {
        const next: Coord = this.getTopology().getNextCoord(coord, direction, distance);
        const torified: Coord = this.torifyCoord(next);
        return MGPOptional.of(torified);
    }

    public override getNeighbors(coord: Coord): Set<Coord> {
        return this
            .getTopology() // TODO: kill this line ?
            .getNeighbors(coord)
            .map((c: Coord) => {
                return this.torifyCoord(c);
            });
    }

}
